#!/usr/bin/env node
// install-launcher.mjs — registers the monster:// URL protocol for THIS user on Windows, so a
// website (the Doorway's Launch button) can start the app: HKCU\Software\Classes\monster →
// "<node.exe>" "<launch.mjs>" "%1". HKCU only, so no admin; idempotent — every `reg add` carries
// /f, so re-running after a move or a new node just updates the value.
//
//   npm run install-launcher
//
// Non-Windows: nothing to register — the message says to use `npm start`.

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

export const PROTOCOL = 'monster';
export const PROTOCOL_KEY = `HKCU\\Software\\Classes\\${PROTOCOL}`;
export const COMMAND_KEY = `${PROTOCOL_KEY}\\shell\\open\\command`;
export const LAUNCH_SCRIPT = path.join(path.dirname(fileURLToPath(import.meta.url)), 'launch.mjs');

/** What a reinstall prints so the user can undo it. */
export const UNINSTALL_COMMAND = `reg delete ${PROTOCOL_KEY} /f`;

/**
 * The registry writes, as data: [key, value name, data]. The default value (`/ve`) of the
 * protocol key is the display name; "URL Protocol" (empty) is what makes it a URL scheme
 * without a launcher UI; the open command quotes every path and the "%1" the browser passes.
 */
export function registration({ execPath = process.execPath, launchScript = LAUNCH_SCRIPT } = {}) {
	return [
		{ key: PROTOCOL_KEY, value: null, data: `URL:${PROTOCOL} Protocol` },
		{ key: PROTOCOL_KEY, value: 'URL Protocol', data: '' },
		{ key: COMMAND_KEY, value: null, data: `"${execPath}" "${launchScript}" "%1"` }
	];
}

/** One `reg add` argv, as reg.exe takes it. `/f` overwrites without a prompt. */
export function regAddArgs(entry) {
	return [
		'add',
		entry.key,
		entry.value === null ? '/ve' : '/v',
		...(entry.value === null ? [] : [entry.value]),
		'/d',
		entry.data,
		'/f'
	];
}

/** Apply the registration. Returns one result per write; a write that fails stops the rest. */
export function register({ entries = registration(), run = spawnSync } = {}) {
	const results = [];
	for (const entry of entries) {
		const args = regAddArgs(entry);
		const r = run('reg.exe', args, { encoding: 'utf8', windowsHide: true, timeout: 10_000 });
		results.push({ key: entry.key, ok: !r.error && r.status === 0, stderr: String(r.stderr ?? '').trim() });
		if (!results.at(-1).ok) break;
	}
	return results;
}

/** Read back the open command, so a reinstall can show what Windows now holds. Null when unset. */
export function readCommand({ run = spawnSync } = {}) {
	const r = run('reg.exe', ['query', COMMAND_KEY, '/ve'], { encoding: 'utf8', windowsHide: true, timeout: 10_000 });
	if (r.error || r.status !== 0) return null;
	const m = /REG_SZ\s+(.+?)\s*$/.exec(String(r.stdout ?? ''));
	return m ? m[1] : null;
}

/** The installer's own output: one line per write, then how to try it and how to undo it. */
export function report({ results = register(), command = readCommand(), out = console.log, err = console.error } = {}) {
	for (const r of results) {
		out(`${r.ok ? 'ok  ' : 'FAIL'} reg add ${r.key}${r.stderr ? ` — ${r.stderr}` : ''}`);
	}
	if (!results.every((r) => r.ok)) {
		err(`registration incomplete — fix the failing step above and re-run; to start over:\n  ${UNINSTALL_COMMAND}`);
		return 1;
	}
	out(`\nmonster:// is registered for this user. The open command is now:\n  ${command ?? '(could not read it back)'}`);
	out(`\nTry it: in a terminal, \`npm run launch\` — or click Launch on https://monster.work.`);
	out(`Uninstall:\n  ${UNINSTALL_COMMAND}`);
	return 0;
}

// Only run the installer when invoked directly — importing it (tests, other scripts) touches nothing.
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
	if (process.platform !== 'win32') console.log('protocol registration is Windows-only; use npm start');
	else process.exitCode = report();
}
