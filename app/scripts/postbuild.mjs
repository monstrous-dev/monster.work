// After a static build the SPA shell is build/spa.html (adapter-static's fallback). Copy it to
// index.html so "/" works on any static host without rewrite rules; deep links still need the
// host to rewrite unknown paths to /spa.html (see README). No-op for the node build.
import fs from 'node:fs';

const spa = 'build/spa.html';
if (fs.existsSync(spa)) {
	fs.copyFileSync(spa, 'build/index.html');
	console.log('[postbuild] copied build/spa.html -> build/index.html');
}

// Windows: pre-compile the native folder picker (native/FolderPicker.cs → ~/.monster.work/bin), so
// even the first Browse… click opens the dialog instantly. Best-effort — the server compiles it
// lazily if this is skipped, and falls back to PowerShell when no csc.exe exists.
if (process.platform === 'win32' && fs.existsSync('native/FolderPicker.cs')) {
	const { execFileSync } = await import('node:child_process');
	const path = await import('node:path');
	const os = await import('node:os');
	const csc = 'C:\\Windows\\Microsoft.NET\\Framework64\\v4.0.30319\\csc.exe';
	const home = process.env.MONSTER_WORK_HOME ?? path.join(os.homedir(), '.monster.work');
	const exe = path.join(home, 'bin', 'FolderPicker.exe');
	try {
		if (fs.existsSync(csc)) {
			fs.mkdirSync(path.dirname(exe), { recursive: true });
			execFileSync(
				csc,
				['-nologo', '-target:winexe', '-optimize', `-out:${exe}`, path.resolve('native/FolderPicker.cs')],
				{
					stdio: 'ignore',
					windowsHide: true
				}
			);
			console.log(`[postbuild] compiled the native folder picker -> ${exe}`);
		}
	} catch (e) {
		console.log(`[postbuild] folder picker not compiled (${e.message}) — the server will retry on first use`);
	}
}
