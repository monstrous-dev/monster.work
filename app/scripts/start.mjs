// The manual start of the built local server — and, since ADR-0022, the always-up entry point:
// the Startup-folder .vbs (scripts/install-autostart.mjs) runs it at every logon and monster://
// (scripts/launch.mjs) spawns it on click, so it must be safe to run while a copy is already up.
//
// Single-instance guard, before anything binds:
//   • the port already answers /healthz as monster.work → say so and exit 0
//     (the running copy IS the server; a second start is a no-op, never an EADDRINUSE crash;
//     there is no local UI, so nothing is opened — the app lives at app.monster.work);
//   • anything else answers — another service, a non-JSON page, a socket that hangs while
//     netstat shows a listener — → name the listening pid and exit 1. Never bind-fail silently:
//     a foreign process on our port is the user's call to stop (the chief: /chief-stop), never
//     ours to kill (house rule: this script kills nothing);
//   • connection refused, or a hang with nothing listening → the port is free → serve.
//
// The helpers are pure (fetch and netstat injected) so src/lib/server/start.test.ts pins them
// with mocks — no test starts a server, opens a browser or runs netstat. The probe URL, the
// .env load and the browser open come from launch.mjs so the two entry points can never disagree
// about where the server is. The flow runs only when invoked directly; importing the file (the
// tests) touches neither the port nor the build.

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { PROBE_TIMEOUT_MS, loadDotEnv, resolveTarget } from './launch.mjs';

/** What /healthz must say (its `service` field) for a listener to count as us. */
export const SERVICE = 'monster.work';

/**
 * What is on the port right now. `answered` carries the status, the `service` field of a JSON
 * body (null when absent or not JSON) and a snippet of the body; `refused` means nothing
 * listens; `stuck` means the probe failed some other way (timeout, reset) — see decide().
 * Never throws.
 * @param {string} baseUrl
 * @param {{ fetchImpl?: typeof fetch, timeoutMs?: number }} [deps]
 * @returns {Promise<
 *  	| { kind: 'answered', status: number, service: string | null, snippet: string }
 *  	| { kind: 'refused' }
 *  	| { kind: 'stuck', reason: string }
 * >}
 */
export async function probeInstance(baseUrl, { fetchImpl = fetch, timeoutMs = PROBE_TIMEOUT_MS } = {}) {
	try {
		const res = await fetchImpl(`${baseUrl}/healthz`, { signal: AbortSignal.timeout(timeoutMs) });
		const text = await res.text().catch(() => '');
		let body = null;
		try {
			body = JSON.parse(text);
		} catch {
			/* not JSON — a foreign page */
		}
		const service = body && typeof body === 'object' && typeof body.service === 'string' ? body.service : null;
		return { kind: 'answered', status: res.status, service, snippet: text.slice(0, 120) };
	} catch (e) {
		// A DOMException's own .code is a number (23 for TimeoutError) — only a string code, which
		// is how Node wraps connect errors (cause.code), can mean ECONNREFUSED.
		const code = [e?.cause?.code, e?.code].find((c) => typeof c === 'string') ?? null;
		return code === 'ECONNREFUSED' ? { kind: 'refused' } : { kind: 'stuck', reason: code ?? e?.name ?? 'error' };
	}
}

/** True when a probe answered 200 as monster.work. */
const isUs = (probe) => probe.kind === 'answered' && probe.status === 200 && probe.service === SERVICE;

/**
 * The decision. `listenerPid` is what netstat shows on the port (null when nothing or unknown);
 * it only matters for a `stuck` probe — a hang with no listener is a free port, a hang with one
 * is a foreign process that must not be bind-fought.
 * @param {Awaited<ReturnType<typeof probeInstance>>} probe
 * @param {number | null} [listenerPid]
 * @returns {{ action: 'serve' } | { action: 'open' } | { action: 'foreign', probe: object, pid: number | null }}
 */
export function decide(probe, listenerPid = null) {
	if (probe.kind === 'refused') return { action: 'serve' };
	if (isUs(probe)) return { action: 'open' };
	if (probe.kind === 'stuck' && listenerPid === null) return { action: 'serve' };
	return { action: 'foreign', probe, pid: listenerPid };
}

/**
 * The pid LISTENING on the port, from `netstat -ano` output. Null when nothing listens or the
 * text is not netstat's. IPv4 and IPv6 lines both count; the first listening pid wins (a
 * dual-stack server shows the same pid twice). Client rows (ESTABLISHED, TIME_WAIT) never match.
 * @param {string} stdout
 * @param {number | string} port
 * @returns {number | null}
 */
export function parseNetstatListening(stdout, port) {
	const want = String(port);
	for (const line of String(stdout ?? '').split(/\r?\n/)) {
		const m = /^\s*TCP\s+\S+:(\d+)\s+\S+\s+LISTENING\s+(\d+)\s*$/i.exec(line);
		if (m && m[1] === want) return Number(m[2]);
	}
	return null;
}

/**
 * Who listens on the port: netstat on Windows, lsof elsewhere. Best-effort — null when the tool
 * is missing, fails, or shows no listener.
 * @param {number | string} port
 * @param {{ run?: typeof spawnSync, platform?: NodeJS.Platform }} [deps]
 * @returns {number | null}
 */
export function findPortOwner(port, { run = spawnSync, platform = process.platform } = {}) {
	if (platform === 'win32') {
		const r = run('netstat', ['-ano'], { encoding: 'utf8', windowsHide: true, timeout: 10_000 });
		return r.error || r.status !== 0 ? null : parseNetstatListening(r.stdout, port);
	}
	const r = run('lsof', ['-nP', `-iTCP:${port}`, '-sTCP:LISTEN', '-t'], { encoding: 'utf8', timeout: 10_000 });
	if (r.error || r.status !== 0) return null;
	const first = String(r.stdout ?? '')
		.split(/\r?\n/)
		.find((l) => /^\d+$/.test(l.trim()));
	return first ? Number(first) : null;
}

/**
 * The one line for the foreign case: what answered, which pid, what to do, and that nothing was
 * killed. The same text goes to stderr and to the log the .vbs leaves behind.
 * @param {{ port: number | string }} t
 * @param {Awaited<ReturnType<typeof probeInstance>>} probe
 * @param {number | null} pid
 * @returns {string}
 */
export function foreignMessage(t, probe, pid) {
	const who =
		probe.kind === 'answered'
			? `answered ${probe.status}${probe.service ? ` as service "${probe.service}"` : ' with an unknown body'}`
			: `did not answer (${probe.reason})`;
	return (
		`[monster.work] port ${t.port} is taken — something else ${who}` +
		`${pid !== null ? ` (pid ${pid})` : ''}. Nothing was killed: stop that process yourself` +
		` (if it is the chief, /chief-stop) and run this again. Refusing to bind.`
	);
}

/**
 * The guard. Returns the exit code when start.mjs must NOT serve — 0: already us, nothing to
 * start (no browser opens; the app is at app.monster.work); 1: someone else owns the port —
 * and null when the port is free and the caller should serve. netstat runs only when the answer
 * was neither a plain refusal nor plainly ours: it decides a hang, and names the foreign pid.
 * @param {NodeJS.ProcessEnv} [env]
 * @param {{
 *  	fetchImpl?: typeof fetch,
 *  	run?: typeof spawnSync,
 *  	log?: (...args: unknown[]) => void
 * }} [deps]
 * @returns {Promise<0 | 1 | null>}
 */
export async function guard(env = process.env, { fetchImpl = fetch, run = spawnSync, log = console.error } = {}) {
	const t = resolveTarget(env);
	const probe = await probeInstance(t.baseUrl, { fetchImpl });
	if (isUs(probe)) {
		log(`[monster.work] already up at ${t.baseUrl} — nothing to start. The app is at https://app.monster.work`);
		return 0;
	}
	const pid = probe.kind === 'refused' ? null : findPortOwner(t.port, { run });
	if (decide(probe, pid).action === 'serve') return null;
	log(foreignMessage(t, probe, pid));
	return 1;
}

// Only run the flow when invoked directly (the .vbs, launch.mjs, `npm start`) — tests import the helpers.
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
	// .env first (dotenv never overrides what is already set), then the defaults adapter-node
	// reads: HOST/PORT are defaulted here so Windows needs no cross-env and the server can never
	// drift off loopback.
	await loadDotEnv();
	process.env.HOST ??= '127.0.0.1';
	process.env.PORT ??= '47190';
	const code = await guard();
	if (code !== null) process.exitCode = code;
	else {
		console.log(
			`[monster.work] API on http://127.0.0.1:${process.env.PORT} — no local UI; open https://app.monster.work`
		);
		// Eager-import every server chunk BEFORE serving: adapter-node lazy-loads route chunks from
		// build/server/chunks at first request, so any later rewrite of build/ (a worker's
		// verification build racing prod) renames files the in-memory manifest still wants — and
		// unloaded routes start 500ing with no CORS header (three incidents on 2026-12-17). With
		// every chunk in the ESM cache, the running server is immune to disk rewrites; a deploy is
		// still stop → build → launch.
		try {
			const chunksDir = new URL('../build/server/chunks/', import.meta.url);
			for (const f of fs.readdirSync(chunksDir)) {
				if (f.endsWith('.js')) await import(new URL(f, chunksDir).href);
			}
		} catch (e) {
			console.warn(`[monster.work] chunk preflight failed — serving with lazy imports: ${e?.message ?? e}`);
		}
		await import('../build/index.js');
	}
}
