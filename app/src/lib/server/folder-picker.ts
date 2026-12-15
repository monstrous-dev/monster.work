import { execFile, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// ——— The OS folder picker (the registry's Browse… button) ———
// The server runs on the operator's machine (local-first, ADR-0017), so the native folder dialog
// opens HERE and the absolute path it returns is exactly what the registry needs. No browser can
// hand us that path; the browser only asks the server to show the dialog where the folders live.
//
// Windows shows the MODERN Explorer-style picker (IFileDialog + FOS_PICKFOLDERS): the one with the
// address bar, navigation pane, search and "New folder" — the same dialog Explorer uses. The legacy
// FolderBrowserDialog (a Win95 tree) is only the fallback when the modern one cannot load.
//
// Two visibility lessons, both learned the hard way (2026-12-10):
//  · a dialog shown from the server process with no owner is drawn BEHIND the browser, so the
//    person sees nothing and the request looks dead for the whole timeout — hence the topmost owner
//    form, shown and activated first, passed to Show()/ShowDialog();
//  · the console window never appears, so `-WindowStyle Hidden` costs nothing and prevents a flash.

export const PICK_TIMEOUT_MS = 10 * 60_000; // a dialog can sit open while the person thinks

export type PickOutcome =
	| { ok: true; path: string | null } // null = the dialog was closed without a choice
	| { ok: false; status: number; error: string };

/** A native-picker crash inside this window happened before any dialog could open — fall back. */
const FAST_FAIL_MS = 3_000;

type Runner = (
	file: string,
	args: string[],
	timeout: number
) => Promise<{ code: number; stdout: string; stderr: string; missing?: boolean; durationMs?: number }>;

const defaultRunner: Runner = (file, args, timeout) =>
	new Promise((resolve) => {
		const startedAt = Date.now();
		execFile(
			file,
			args,
			{ timeout, windowsHide: true, encoding: 'utf8', maxBuffer: 1024 * 64 },
			(err, stdout, stderr) => {
				const durationMs = Date.now() - startedAt;
				const e = err as (NodeJS.ErrnoException & { killed?: boolean }) | null;
				if (!e) return resolve({ code: 0, stdout: String(stdout), stderr: String(stderr), durationMs });
				const missing = e.code === 'ENOENT';
				resolve({
					code: typeof e.code === 'number' ? e.code : -1,
					stdout: String(stdout),
					stderr: String(e.message ?? ''),
					missing,
					durationMs
				});
			}
		);
	});

/**
 * The modern Windows folder picker as a self-contained PowerShell script: IFileDialog with
 * FOS_PICKFOLDERS (the Explorer dialog), driven from a topmost owner form so it opens in front.
 * Prints the chosen path, or CANCELLED when the dialog was dismissed.
 */
export function win32ModernPickerScript(initialDir = ''): string {
	return `$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Windows.Forms, System.Drawing
$cs = @'
using System;
using System.Runtime.InteropServices;

[ComImport, Guid("DC1C5A9C-E88A-4dde-A5A1-60F82A20AEF7")]
class FileOpenDialogRCW { }

[ComImport, Guid("d57c7288-d4ad-4768-be02-9d969532d960"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IFileOpenDialog
{
    [PreserveSig] int Show(IntPtr parent);
    void SetFileTypes(uint cFileTypes, IntPtr rgFilterSpec);
    void SetFileTypeIndex(uint iFileType);
    void GetFileTypeIndex(out uint piFileType);
    void Advise(IntPtr pfde, out uint pdwCookie);
    void Unadvise(uint dwCookie);
    void SetOptions(uint fos);
    void GetOptions(out uint pfos);
    void SetDefaultFolder(IShellItem psi);
    void SetFolder(IShellItem psi);
    void GetFolder(out IShellItem ppsi);
    void GetCurrentSelection(out IShellItem ppsi);
    void SetFileName([MarshalAs(UnmanagedType.LPWStr)] string pszName);
    void GetFileName(out IntPtr pszName);
    void SetTitle([MarshalAs(UnmanagedType.LPWStr)] string pszTitle);
    void SetOkButtonLabel([MarshalAs(UnmanagedType.LPWStr)] string pszText);
    void SetFileNameLabel([MarshalAs(UnmanagedType.LPWStr)] string pszLabel);
    void GetResult(out IShellItem ppsi);
    void AddPlace(IShellItem psi, int fdap);
    void SetDefaultExtension([MarshalAs(UnmanagedType.LPWStr)] string pszDefaultExtension);
    void Close(int hr);
    void SetClientGuid(ref Guid guid);
    void ClearClientData();
    void SetFilter(IntPtr pFilter);
    void GetResults(out IntPtr ppenum);
    void GetSelectedItems(out IntPtr ppsai);
}

[ComImport, Guid("43826d1e-e718-42ee-bc55-a1e261c37bfe"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IShellItem
{
    void BindToHandler(IntPtr pbc, ref Guid bhid, ref Guid riid, out IntPtr ppv);
    void GetParent(out IShellItem ppsi);
    void GetDisplayName(uint sigdnName, out IntPtr ppszName);
    void GetAttributes(uint sfgaoMask, out uint psfgaoAttribs);
    void Compare(IShellItem psi, uint hint, out int piOrder);
}

public static class ModernFolderPicker
{
    [DllImport("shell32.dll", CharSet = CharSet.Unicode, PreserveSig = true)]
    static extern int SHCreateItemFromParsingName(string pszPath, IntPtr pbc, ref Guid riid, out IShellItem ppv);

    public static string Show(string title, string initial, IntPtr owner)
    {
        var dlg = (IFileOpenDialog)new FileOpenDialogRCW();
        uint opts;
        dlg.GetOptions(out opts);
        // PICKFOLDERS | FORCEFILESYSTEM | PATHMUSTEXIST | NOCHANGEDIR
        opts |= 0x20u | 0x40u | 0x800u | 0x8u;
        dlg.SetOptions(opts);
        dlg.SetTitle(title);
        dlg.SetOkButtonLabel("Select folder");
        if (!string.IsNullOrEmpty(initial) && System.IO.Directory.Exists(initial))
        {
            var iid = typeof(IShellItem).GUID;
            IShellItem folder;
            if (SHCreateItemFromParsingName(initial, IntPtr.Zero, ref iid, out folder) == 0) dlg.SetFolder(folder);
        }
        if (dlg.Show(owner) != 0) return null;
        IShellItem item;
        dlg.GetResult(out item);
        IntPtr psz;
        item.GetDisplayName(0x80058000u, out psz); // SIGDN_FILESYSPATH
        var picked = Marshal.PtrToStringUni(psz);
        Marshal.FreeCoTaskMem(psz);
        return picked;
    }
}
'@
Add-Type -TypeDefinition $cs -ReferencedAssemblies System.Windows.Forms, System.Drawing
$owner = New-Object System.Windows.Forms.Form
$owner.TopMost = $true
$owner.ShowInTaskbar = $false
$owner.FormBorderStyle = 'None'
$owner.Size = New-Object System.Drawing.Size(1,1)
$owner.StartPosition = 'CenterScreen'
$owner.Show()
$owner.Activate()
try {
  $picked = [ModernFolderPicker]::Show('Pick the project folder', '${initialDir.replace(/'/g, "''")}', $owner.Handle)
} finally {
  $owner.Close()
}
if ($picked) { Write-Output $picked } else { Write-Output 'CANCELLED' }
`;
}

/** The legacy Windows dialog — the fallback when the modern picker cannot be loaded. */
const WIN32_LEGACY_SCRIPT = [
	'Add-Type -AssemblyName System.Windows.Forms',
	'[System.Windows.Forms.Application]::EnableVisualStyles()',
	'$owner = New-Object System.Windows.Forms.Form',
	'$owner.TopMost = $true',
	'$owner.ShowInTaskbar = $false',
	"$owner.FormBorderStyle = 'None'",
	'$owner.Size = New-Object System.Drawing.Size(1,1)',
	"$owner.StartPosition = 'CenterScreen'",
	'$owner.Show()',
	'$owner.Activate()',
	'$f = New-Object System.Windows.Forms.FolderBrowserDialog',
	"$f.Description = 'Pick the project folder'",
	'$f.ShowNewFolderButton = $true',
	'$f.ShowDialog($owner) | Out-Null',
	'if ($f.SelectedPath) { Write-Output $f.SelectedPath } else { Write-Output "CANCELLED" }',
	'$owner.Close()'
].join('; ');

/** The one command per platform that shows the OS's own folder dialog (win32: the legacy fallback). */
export function pickerCommand(platform: NodeJS.Platform = process.platform): { file: string; args: string[] } | null {
	switch (platform) {
		case 'win32':
			return {
				file: 'powershell.exe',
				args: ['-NoProfile', '-NoLogo', '-STA', '-WindowStyle', 'Hidden', '-Command', WIN32_LEGACY_SCRIPT]
			};
		case 'darwin':
			// AppleScript's choose folder already activates its own sheet/window.
			return { file: 'osascript', args: ['-e', 'POSIX path of (choose folder with prompt "Pick the project folder")'] };
		case 'linux':
			return { file: 'zenity', args: ['--file-selection', '--directory', '--title', 'Pick the project folder'] };
		default:
			return null;
	}
}

/** Write a PowerShell script to a temp file, run it, remove it. */
async function runScript(run: Runner, script: string, timeout: number) {
	const file = path.join(os.tmpdir(), `monster-folder-pick-${process.pid}-${Date.now()}.ps1`);
	fs.writeFileSync(file, script, 'utf8');
	try {
		return await run(
			'powershell.exe',
			['-NoProfile', '-NoLogo', '-STA', '-WindowStyle', 'Hidden', '-ExecutionPolicy', 'Bypass', '-File', file],
			timeout
		);
	} finally {
		try {
			fs.unlinkSync(file);
		} catch {
			/* already gone */
		}
	}
}

/**
 * Where the picker opens. The person's workspace root first — E:\data.monster on this machine, where
 * projects live — so Browse… lands where the folders actually are instead of in a system folder;
 * the home directory is only the fallback when that root does not exist.
 */
export function defaultPickerDir(): string {
	const root = process.env.MONSTER_WORKSPACE_ROOT ?? 'E:\\data.monster';
	try {
		if (fs.statSync(root).isDirectory()) return root;
	} catch {
		/* not on this machine — fall through */
	}
	return process.env.USERPROFILE ?? os.homedir();
}

/**
 * One dialog at a time. Windows refuses a second modal folder pick while one is open — the OS call
 * returns cancel instantly, which reads as "Browse did nothing". A second request therefore gets an
 * honest 409 instead of a ghost dialog.
 */
let pickInFlight = false;

export async function pickFolder(
	platform: NodeJS.Platform = process.platform,
	run: Runner = defaultRunner,
	initialDir: string = defaultPickerDir()
): Promise<PickOutcome> {
	if (pickInFlight) {
		return { ok: false, status: 409, error: 'a folder dialog is already open on this machine — finish it first' };
	}
	pickInFlight = true;
	try {
		return await pickFolderInner(platform, run, initialDir);
	} finally {
		pickInFlight = false;
	}
}

// ——— The native picker exe (2026-12-10) ———
// The PowerShell route took ~10 s per click (4 s PowerShell cold start + an in-process C# compile).
// data.monster's dialog is instant because it calls IFileOpenDialog directly (tauri-plugin-dialog →
// rfd). native/FolderPicker.cs makes exactly rfd's calls — no title, no button label (Windows says
// "Select Folder"), the foreground browser window as owner — and is compiled ONCE with the csc.exe
// that ships with Windows, cached under ~/.monster.work/bin. A click then costs a process spawn.

const CSC = 'C:\\Windows\\Microsoft.NET\\Framework64\\v4.0.30319\\csc.exe';

export function pickerSource(): string {
	return path.resolve(process.cwd(), 'native', 'FolderPicker.cs');
}

function pickerExePath(): string {
	const home = process.env.MONSTER_WORK_HOME ?? path.join(os.homedir(), '.monster.work');
	return path.join(home, 'bin', 'FolderPicker.exe');
}

/** The compiled picker, building it when missing or older than its source; null when it can't be. */
export function ensurePickerExe(): string | null {
	const src = pickerSource();
	const exe = pickerExePath();
	try {
		const srcTime = fs.statSync(src).mtimeMs;
		try {
			if (fs.statSync(exe).mtimeMs >= srcTime) return exe;
		} catch {
			/* not built yet */
		}
		if (!fs.existsSync(CSC)) return null;
		fs.mkdirSync(path.dirname(exe), { recursive: true });
		execFileSync(CSC, ['-nologo', '-target:winexe', '-optimize', `-out:${exe}`, src], {
			windowsHide: true,
			timeout: 60_000,
			stdio: 'ignore'
		});
		return fs.existsSync(exe) ? exe : null;
	} catch {
		return null;
	}
}

/**
 * The native exe failed (non-zero exit, not ENOENT). A crash inside the first seconds happened
 * before any dialog could open (e.g. a console-less stdout blowing up) — the caller falls back to
 * the PowerShell picker. A slow failure means the dialog WAS on screen: a second one would be a
 * ghost, so the failure is reported instead.
 */
export function nativeExeFailure(
	code: number,
	stderr: string,
	durationMs?: number
): { ok: false; status: 500; error: string } | null {
	if (typeof durationMs === 'number' && durationMs <= FAST_FAIL_MS) return null;
	return { ok: false, status: 500, error: stderr.trim() || `the folder picker closed unexpectedly (exit ${code})` };
}

async function pickFolderInner(platform: NodeJS.Platform, run: Runner, initialDir: string): Promise<PickOutcome> {
	if (platform === 'win32' && run === defaultRunner) {
		const exe = ensurePickerExe();
		if (exe) {
			const r = await run(exe, [initialDir], PICK_TIMEOUT_MS);
			const text = r.stdout.trim();
			if (r.code === 0 && text && !/^CANCELLED$/i.test(text)) return { ok: true, path: path.normalize(text) };
			if (r.code === 0) return { ok: true, path: null };
			if (!r.missing) {
				// A fast crash means no dialog ever opened (e.g. the winexe's console-less stdout blew
				// up) — the PowerShell picker still works. A slow failure means the dialog WAS on
				// screen: a second one would be a ghost, so the error is reported instead.
				const failure = nativeExeFailure(r.code, r.stderr, r.durationMs);
				if (failure) return failure;
			}
		}
	}
	// Windows: the modern Explorer-style picker first, the legacy tree only if it cannot load.
	if (platform === 'win32') {
		const modern = await runScript(run, win32ModernPickerScript(initialDir), PICK_TIMEOUT_MS);
		if (modern.missing) {
			return {
				ok: false,
				status: 501,
				error: 'no folder picker available on this machine (powershell.exe not found) — type the folder path instead'
			};
		}
		const modernText = modern.stdout.trim();
		if (modern.code === 0 && !/^CANCELLED$/i.test(modernText)) {
			return { ok: true, path: modernText ? path.normalize(modernText) : null };
		}
		// A real dialog was closed without a choice: that is a null pick, not a failure.
		if (modern.code === 0) return { ok: true, path: null };
		// The modern picker failed to load (compile/permission) — fall back to the legacy dialog.
		const legacy = pickerCommand(platform);
		if (!legacy) return { ok: false, status: 501, error: 'no folder picker for this platform' };
		const r = await run(legacy.file, legacy.args, PICK_TIMEOUT_MS);
		if (r.missing) {
			return {
				ok: false,
				status: 501,
				error: `no folder picker available on this machine (${legacy.file} not found) — type the folder path instead`
			};
		}
		const text = r.stdout.trim();
		if (text && !/^CANCELLED$/i.test(text)) return { ok: true, path: path.normalize(text) };
		if (r.code === 0) return { ok: true, path: null };
		return { ok: false, status: 500, error: r.stderr.trim() || `the folder picker failed (exit ${r.code})` };
	}

	const cmd = pickerCommand(platform);
	if (!cmd)
		return { ok: false, status: 501, error: 'no folder picker for this platform — type the folder path instead' };
	const { code, stdout, stderr, missing } = await run(cmd.file, cmd.args, PICK_TIMEOUT_MS);
	if (missing) {
		return {
			ok: false,
			status: 501,
			error: `no folder picker available on this machine (${cmd.file} not found) — type the folder path instead`
		};
	}
	// Cancel vs failure, per platform: osascript and zenity exit 1 when the dialog was closed
	// without a choice, anything else is real.
	const picked = stdout.trim();
	if (picked) {
		return { ok: true, path: platform === 'darwin' ? picked.replace(/\/+$/, '') : path.normalize(picked) };
	}
	if (code === 1) return { ok: true, path: null };
	return { ok: false, status: 500, error: stderr.trim() || `the folder picker failed (exit ${code})` };
}
