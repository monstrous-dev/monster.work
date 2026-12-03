#!/usr/bin/env node
// uninstall-autostart.mjs — removes the Startup-folder .vbs that install-autostart.mjs wrote
// (ADR-0022). Idempotent: says so when there is nothing to remove. The running server, if any,
// is not touched — this only ends the auto-start; `npm run start` still works by hand.
//
//   npm run uninstall-autostart

import fs from 'node:fs';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { uninstall } from './install-autostart.mjs';

/** The uninstaller's own output. Returns the exit code. */
export function report({ result = uninstall(), platform = process.platform, out = console.log } = {}) {
	if (platform !== 'win32' || result.outcome === 'unsupported') {
		out('auto-start is Windows-only — nothing to remove.');
		return 0;
	}
	out(
		result.outcome === 'removed'
			? `ok   removed ${result.file}`
			: `not installed — ${result.file} is not there (already removed?).`
	);
	return 0;
}

// Only run when invoked directly — importing it (tests) touches nothing.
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
	if (process.platform !== 'win32') console.log('auto-start is Windows-only — nothing to remove');
	else process.exitCode = report();
}
