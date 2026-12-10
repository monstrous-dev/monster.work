import { execFile } from 'node:child_process';
import path from 'node:path';

// ——— The OS folder picker (the registry's Browse… button) ———
// The server runs on the operator's machine (local-first, ADR-0017), so the native folder dialog
// opens HERE — Windows FolderBrowserDialog, macOS choose folder, Linux zenity — and the absolute
// path it returns is exactly what the registry needs. No browser can hand us that path; the
// browser only asks the server to show the dialog on the machine where the folders live.

export const PICK_TIMEOUT_MS = 10 * 60_000; // a dialog can sit open while the person thinks

export type PickOutcome =
	| { ok: true; path: string | null } // null = the dialog was closed without a choice
	| { ok: false; status: number; error: string };

type Runner = (
	file: string,
	args: string[],
	timeout: number
) => Promise<{ code: number; stdout: string; stderr: string; missing?: boolean }>;

const defaultRunner: Runner = (file, args, timeout) =>
	new Promise((resolve) => {
		execFile(
			file,
			args,
			{ timeout, windowsHide: true, encoding: 'utf8', maxBuffer: 1024 * 64 },
			(err, stdout, stderr) => {
				const e = err as (NodeJS.ErrnoException & { killed?: boolean }) | null;
				if (!e) return resolve({ code: 0, stdout: String(stdout), stderr: String(stderr) });
				const missing = e.code === 'ENOENT';
				resolve({
					code: typeof e.code === 'number' ? e.code : -1,
					stdout: String(stdout),
					stderr: String(e.message ?? ''),
					missing
				});
			}
		);
	});

/** The one command per platform that shows the OS's own folder dialog. */
export function pickerCommand(platform: NodeJS.Platform = process.platform): { file: string; args: string[] } | null {
	switch (platform) {
		case 'win32':
			// Why the owner form (2026-12-10): FolderBrowserDialog opened from the server process is
			// drawn BEHIND the browser — the person clicks Browse…, sees nothing, and the request sits
			// for the whole 10-minute picker timeout. A zero-size TopMost owner form, shown first and
			// passed to ShowDialog, brings the dialog to the foreground the way an Explorer window
			// would. EnableVisualStyles keeps the modern control look.
			return {
				file: 'powershell.exe',
				args: [
					'-NoProfile',
					'-NoLogo',
					'-STA',
					'-WindowStyle',
					'Hidden',
					'-Command',
					[
						'Add-Type -AssemblyName System.Windows.Forms',
						'[System.Windows.Forms.Application]::EnableVisualStyles()',
						// the invisible owner: topmost, taskbar-less, no chrome — its only job is to be the dialog\'s parent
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
						// ShowDialog(owner) is what makes it appear on top instead of behind the browser
						"if ($f.ShowDialog($owner) -eq 'OK') { $f.SelectedPath }",
						'$owner.Close()'
					].join('; ')
				]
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

export async function pickFolder(
	platform: NodeJS.Platform = process.platform,
	run: Runner = defaultRunner
): Promise<PickOutcome> {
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
	// Cancel vs failure, per platform: windows powershell always exits 0 (empty stdout = no choice);
	// osascript and zenity exit 1 when the dialog was closed without a choice, anything else is real.
	const picked = stdout.trim();
	if (picked) {
		return { ok: true, path: platform === 'darwin' ? picked.replace(/\/+$/, '') : path.normalize(picked) };
	}
	if (platform === 'win32' || code === 1) return { ok: true, path: null };
	return { ok: false, status: 500, error: stderr.trim() || `the folder picker failed (exit ${code})` };
}
