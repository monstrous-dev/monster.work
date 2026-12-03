#!/usr/bin/env node
// install-autostart.mjs — makes monster.work always-up on THIS machine (ADR-0022): a .vbs in the
// user's Startup folder that runs `node <abs>/scripts/start.mjs` hidden at every logon. The
// BrowserClaw and bonsai launchers in that same folder are the precedent — a Startup .vbs needs
// no admin and no Task Scheduler, and is one file to delete.
//
//   npm run install-autostart    → %APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\start-monster-work.vbs
//   npm run uninstall-autostart  → removes it
//
// What the .vbs does: sets the working directory to the app folder (the server and dotenv read
// .env from cwd), then runs the running node and the absolute start.mjs with window style 0
// (hidden) and does not wait. start.mjs's single-instance guard makes the logon copy harmless
// when a server is already up: it opens the browser and exits.
//
// Idempotent: an identical file is left alone, a stale one (app moved, new node) is rewritten,
// and every run prints which — plus how to undo it. Non-Windows: nothing is written; the message
// says so.

import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

export const SCRIPTS_DIR = path.dirname(fileURLToPath(import.meta.url));
export const APP_ROOT = path.resolve(SCRIPTS_DIR, '..');
export const START_SCRIPT = path.join(SCRIPTS_DIR, 'start.mjs');
export const AUTOSTART_NAME = 'start-monster-work.vbs';

/** Windows path for a .vbs string literal: backslashes, and nothing a `"` would break. */
const win = (p) => String(p).replace(/\//g, '\\');

/**
 * The per-user Startup folder Windows runs at logon. Null when APPDATA is unset — a shell
 * without it is not a Windows session we should guess about.
 * @param {NodeJS.ProcessEnv} [env]
 * @returns {string | null}
 */
export function startupDir(env = process.env) {
	return env.APPDATA ? path.join(env.APPDATA, 'Microsoft', 'Windows', 'Start Menu', 'Programs', 'Startup') : null;
}

/** Where the .vbs lives, or null when there is no Startup folder on this machine. */
export function autostartPath(env = process.env) {
	const dir = startupDir(env);
	return dir ? path.join(dir, AUTOSTART_NAME) : null;
}

/**
 * The .vbs text. `"""x"""` is VBS for a quoted string, so the Run argument is the familiar
 * `"node.exe" "start.mjs"`; window style 0 = hidden, False = do not wait. Pure ASCII with CRLF:
 * Windows Script Host reads .vbs as ANSI.
 * @param {{ execPath?: string, appRoot?: string, startScript?: string }} [paths]
 * @returns {string}
 */
export function vbsSource({ execPath = process.execPath, appRoot = APP_ROOT, startScript = START_SCRIPT } = {}) {
	return [
		"' Launch monster.work at Windows logon (ADR-0022: the dev-work intake stays always-up).",
		"' Runs start.mjs hidden; its single-instance guard only opens the browser if a copy is up.",
		"' Written by scripts/install-autostart.mjs - re-run `npm run install-autostart` after moving",
		"' the app or node. Uninstall: `npm run uninstall-autostart` (deletes this file).",
		'Set sh = CreateObject("WScript.Shell")',
		`sh.CurrentDirectory = "${win(appRoot)}"`,
		`sh.Run """${win(execPath)}"" ""${win(startScript)}""", 0, False`,
		''
	].join('\r\n');
}

/** The file as it is on disk, or null when not installed. */
export function readInstalled(file = autostartPath()) {
	try {
		return fs.readFileSync(file, 'utf8');
	} catch {
		return null;
	}
}

/**
 * Write the .vbs. `created` when there was none, `unchanged` when the text already matched
 * (so a re-run never churns the file's timestamp), `updated` when a stale launcher was replaced
 * — `previous` carries what it said. `unsupported` when there is no Startup folder.
 * @param {{ file?: string | null, source?: string }} [opts]
 * @returns {{ outcome: 'created' | 'unchanged' | 'updated' | 'unsupported', file: string | null, previous?: string | null }}
 */
export function install({ file = autostartPath(), source = vbsSource() } = {}) {
	if (!file) return { outcome: 'unsupported', file: null };
	const before = readInstalled(file);
	if (before === source) return { outcome: 'unchanged', file };
	fs.mkdirSync(path.dirname(file), { recursive: true });
	fs.writeFileSync(file, source, 'utf8');
	return { outcome: before === null ? 'created' : 'updated', file, previous: before };
}

/**
 * Delete it. `removed` or `absent`; `unsupported` when there is no Startup folder. Any other
 * failure (permissions) throws — a half-removed launcher is worth stopping for.
 * @param {{ file?: string | null }} [opts]
 * @returns {{ outcome: 'removed' | 'absent' | 'unsupported', file: string | null }}
 */
export function uninstall({ file = autostartPath() } = {}) {
	if (!file) return { outcome: 'unsupported', file: null };
	try {
		fs.unlinkSync(file);
		return { outcome: 'removed', file };
	} catch (e) {
		if (e?.code === 'ENOENT') return { outcome: 'absent', file };
		throw e;
	}
}

/** The installer's own output: what it did, what happens at logon, how to undo. Returns the exit code. */
export function report({
	result = install(),
	platform = process.platform,
	port = process.env.PORT || '5190',
	out = console.log
} = {}) {
	if (platform !== 'win32' || result.outcome === 'unsupported') {
		out(
			'auto-start is Windows-only (a .vbs in the Startup folder); on macOS use a launchd agent, on Linux a systemd user unit — nothing was written.'
		);
		return 0;
	}
	if (result.outcome === 'created') out(`ok   created ${result.file}`);
	else if (result.outcome === 'unchanged') out(`ok   unchanged ${result.file}`);
	else {
		out(`ok   updated ${result.file}`);
		out(`     was: ${result.previous?.split(/\r?\n/).find((l) => l.startsWith('sh.Run')) ?? '(no sh.Run line)'}`);
	}
	out(
		`\nAt the next logon Windows runs it hidden: the server comes up on http://127.0.0.1:${port} (or, if a copy is already up, the browser simply opens).`
	);
	out(`Start it now without waiting for a logon: \`npm run start\`.`);
	out(`Uninstall:\n  npm run uninstall-autostart`);
	return 0;
}

// Only run the installer when invoked directly — importing it (tests, uninstall-autostart.mjs) touches nothing.
const invokedDirectly = (() => {
	try {
		const norm = (p) => (process.platform === 'win32' ? p.toLowerCase() : p);
		return (
			!!process.argv[1] &&
			norm(fs.realpathSync(process.argv[1])) === norm(fs.realpathSync(fileURLToPath(import.meta.url)))
		);
	} catch {
		return false;
	}
})();

if (invokedDirectly) {
	if (process.platform !== 'win32') console.log('auto-start is Windows-only; use npm start');
	else process.exitCode = report();
}
