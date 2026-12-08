#!/usr/bin/env node
// token.mjs — prints this machine's pairing token and a one-click pairing link for the hosted
// app. There is no local UI (2026-12-08), so this is how a person gets the token by hand — it
// replaces "open 127.0.0.1:…/settings → Connection", a page the built server no longer serves.
// Reads GET /api/settings over loopback with no Origin header (the gate passes it, like curl).
//
//   npm run token

import fs from 'node:fs';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { fetchHandoff, hostedUrl, loadDotEnv, resolveTarget } from './launch.mjs';

/** The lines to print. A pure function, so it can be tested. */
export function tokenLines(handoff, baseUrl) {
	if (!handoff) {
		return [
			`[monster.work] no answer from ${baseUrl}, or APP_ORIGIN is not set in app/.env.`,
			'Start the server first (npm start), and make sure app/.env has APP_ORIGIN=https://app.monster.work.'
		];
	}
	return [`Pairing token: ${handoff.token}`, `One-click pairing link: ${hostedUrl(handoff)}`];
}

// Only run the flow when invoked directly (`npm run token`) — tests import the helpers.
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
	await loadDotEnv();
	const t = resolveTarget();
	const handoff = await fetchHandoff(t.baseUrl);
	for (const line of tokenLines(handoff, t.baseUrl)) console.log(line);
	process.exitCode = handoff ? 0 : 1;
}
