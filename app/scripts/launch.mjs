#!/usr/bin/env node
// launch.mjs — the target of the monster:// protocol handler (ADR-0022).
//
//   node scripts/launch.mjs [monster://launch[/path]]
//
// 1. Probe http://127.0.0.1:<PORT>/healthz (2 s). 200 → the server is up; go to step 3.
// 2. Else start the server detached (`node scripts/start.mjs`, its output appended to
//    $MONSTER_WORK_HOME/logs/server.log) and poll /healthz for up to 30 s.
// 3. Open the hosted app at https://app.monster.work — never a local page; there is no local UI
//    (2026-12-08). When the local server could hand over the pairing token, it rides in the URL
//    fragment, so the hosted app opens already paired. Exit 0 (1 when the server never answered).
//
// House rules: this script never kills anything — a port already taken means "already
// running", and the probe decides that, not us (two Launch clicks racing are harmless: the
// second child dies with EADDRINUSE while the first one answers). The one child it spawns is
// detached, hidden and unref'd, so the script always exits. A spawn failure degrades to a
// message in the log, never an unwind. Windows hygiene: cmd.exe is a real executable, so opening
// the browser needs no shell; the empty-string title keeps `start` from treating the URL as a
// window title.
//
// The flow is split into pure helpers so src/lib/server/launch.test.ts drives it with a mocked
// fetch and a mocked spawn — no test ever starts a real server or a real browser.

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

export const PROBE_TIMEOUT_MS = 2_000;
export const START_TIMEOUT_MS = 30_000;
export const POLL_INTERVAL_MS = 500;

/** The hosted app — where every browser opens, since there is no local UI (2026-12-08). */
export const DEFAULT_APP_ORIGIN = 'https://app.monster.work';

/** The app folder — from this file's own location, independent of cwd and of MONSTER_WORK_HOME. */
export const APP_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** Where the server is and where its logs go: the same defaults as scripts/start.mjs. */
export function resolveTarget(env = process.env) {
	const port = Number(env.PORT) || 47190;
	const host = env.HOST || '127.0.0.1';
	const home = env.MONSTER_WORK_HOME || path.join(os.homedir(), '.monster.work');
	const urlHost = host.includes(':') && !host.startsWith('[') ? `[${host}]` : host;
	return { host, port, baseUrl: `http://${urlHost}:${port}`, home, logsDir: path.join(home, 'logs') };
}

/**
 * The page the handler opens: `monster://launch` → `/`, `monster://launch/<safe path>` → that
 * path; anything else (no argument, another scheme, odd characters) → `/`.
 */
export function targetPath(arg) {
	if (typeof arg !== 'string') return '/';
	let u;
	try {
		u = new URL(arg);
	} catch {
		return '/';
	}
	if (u.protocol !== 'monster:' || u.host !== 'launch') return '/';
	const p = u.pathname || '/';
	return /^\/[A-Za-z0-9_-]*(\/[A-Za-z0-9_-]+)*$/.test(p) ? p : '/';
}

/**
 * True when the launch asked for the hosted surface: `monster://launch/hosted`, or any launch URL
 * carrying `surface=hosted`. Everything else opens the local app, exactly as before.
 */
export function hostedRequested(arg) {
	if (typeof arg !== 'string') return false;
	let u;
	try {
		u = new URL(arg);
	} catch {
		return false;
	}
	if (u.protocol !== 'monster:' || u.host !== 'launch') return false;
	if (u.searchParams.get('surface') === 'hosted') return true;
	return /^\/hosted\/?$/.test(u.pathname || '');
}

/**
 * The pairing handoff: this machine's token, so `monster://launch/hosted` can open the hosted app
 * already paired. A loopback request with no Origin passes the gate untouched (the same way curl
 * reads it), and the token only ever travels in a URL fragment — never sent to any server.
 * Returns null when the server does not answer or APP_ORIGIN is not configured.
 */
export async function fetchHandoff(baseUrl, { fetchImpl = fetch, timeoutMs = PROBE_TIMEOUT_MS } = {}) {
	try {
		const res = await fetchImpl(`${baseUrl}/api/settings`, { signal: AbortSignal.timeout(timeoutMs) });
		if (!res.ok) return null;
		const body = await res.json();
		const appOrigin = typeof body?.appOrigin === 'string' && body.appOrigin ? body.appOrigin : null;
		const token = typeof body?.token === 'string' && body.token ? body.token : null;
		return appOrigin && token ? { appOrigin, token } : null;
	} catch {
		return null;
	}
}

/** The hosted URL for a handoff: origin + path + the token in the fragment (stripped by the app on boot). */
export function hostedUrl({ appOrigin, token }, pathname = '/') {
	return `${String(appOrigin).replace(/\/+$/, '')}${pathname}#token=${encodeURIComponent(token)}`;
}

/** One liveness probe: true only on a 200 from /healthz. Never throws. */
export async function probeHealth(baseUrl, { fetchImpl = fetch, timeoutMs = PROBE_TIMEOUT_MS } = {}) {
	try {
		const res = await fetchImpl(`${baseUrl}/healthz`, { signal: AbortSignal.timeout(timeoutMs) });
		return res.status === 200;
	} catch {
		return false;
	}
}

/**
 * Poll /healthz until it answers or the deadline passes. Returns the elapsed ms, or null on
 * timeout. Each probe is timeboxed on its own so a hung socket cannot eat the whole window.
 */
export async function waitForHealth(
	baseUrl,
	{
		timeoutMs = START_TIMEOUT_MS,
		intervalMs = POLL_INTERVAL_MS,
		probeMs = PROBE_TIMEOUT_MS,
		fetchImpl = fetch,
		now = Date.now,
		sleep = (ms) => new Promise((r) => setTimeout(r, ms))
	} = {}
) {
	const started = now();
	for (;;) {
		if (await probeHealth(baseUrl, { fetchImpl, timeoutMs: probeMs })) return now() - started;
		if (now() - started >= timeoutMs) return null;
		await sleep(intervalMs);
	}
}

/** How the default browser opens a URL on each platform. */
export function openBrowserCommand(url, platform = process.platform) {
	if (platform === 'win32') return { cmd: 'cmd.exe', args: ['/c', 'start', '', url] };
	if (platform === 'darwin') return { cmd: 'open', args: [url] };
	return { cmd: 'xdg-open', args: [url] };
}

/** Fire-and-forget the browser. False when the spawn itself failed. */
export function openBrowser(url, { platform = process.platform, spawnImpl = spawn } = {}) {
	const { cmd, args } = openBrowserCommand(url, platform);
	try {
		const child = spawnImpl(cmd, args, { detached: true, stdio: 'ignore', windowsHide: true });
		child.unref?.();
		return true;
	} catch {
		return false;
	}
}

/** The server's start line: the running node and the absolute start.mjs — no .cmd shim, no shell. */
export function startCommand({ execPath = process.execPath, appRoot = APP_ROOT } = {}) {
	return { cmd: execPath, args: [path.join(appRoot, 'scripts', 'start.mjs')], cwd: appRoot };
}

/**
 * Spawn the server detached and hidden, stdout+stderr appended to logPath. Returns the pid and
 * the log path, or null when the log or the spawn itself failed. The parent's handle on the log
 * is closed right after the spawn; the child keeps its own.
 */
export function spawnServer({ command = startCommand(), logPath, env = process.env, spawnImpl = spawn } = {}) {
	let fd;
	try {
		fs.mkdirSync(path.dirname(logPath), { recursive: true });
		fd = fs.openSync(logPath, 'a');
	} catch {
		return null;
	}
	try {
		const child = spawnImpl(command.cmd, command.args, {
			cwd: command.cwd,
			env,
			detached: true,
			windowsHide: true,
			stdio: ['ignore', fd, fd]
		});
		child.unref?.();
		return { pid: child.pid ?? null, logPath };
	} catch {
		return null;
	} finally {
		try {
			fs.closeSync(fd);
		} catch {
			/* already closed */
		}
	}
}

/** Append one timestamped line to the launch log. Best-effort: nothing here may throw. */
export function logger(file) {
	return (message) => {
		try {
			fs.mkdirSync(path.dirname(file), { recursive: true });
			fs.appendFileSync(file, `${new Date().toISOString()} ${message}\n`);
		} catch {
			/* a log that cannot be written is not worth stopping for */
		}
	};
}

/** The last line of the server log that mentions EADDRINUSE, for a friendlier timeout message. */
export function portTakenInLog(logFile) {
	try {
		return /EADDRINUSE/.test(fs.readFileSync(logFile, 'utf8'));
	} catch {
		return false;
	}
}

/** Load app/.env exactly as the server does (dotenv never overrides what is already set). */
export async function loadDotEnv(appRoot = APP_ROOT) {
	process.env.DOTENV_CONFIG_PATH ||= path.join(appRoot, '.env');
	await import('dotenv/config');
}

/** The flow. Returns the exit code: 0 when the app was opened, 1 when the server never answered. */
export async function main(argv = process.argv.slice(2), deps = {}) {
	const { spawnImpl = spawn, fetchImpl = fetch, platform = process.platform, log = console.error, wait = {} } = deps;
	await loadDotEnv();
	const t = resolveTarget();
	const hosted = hostedRequested(argv[0]);
	const note = logger(path.join(t.logsDir, 'launch.log'));

	/**
	 * Where the browser goes: the hosted app, paired via the fragment when the server can hand
	 * over a token (no local UI, 2026-12-08). A hosted launch (`monster://launch/hosted`) lands
	 * on `/`; a plain launch keeps the path it asked for.
	 */
	const destination = async () => {
		const p = hosted ? '/' : targetPath(argv[0]);
		const handoff = await fetchHandoff(t.baseUrl, { fetchImpl });
		return handoff ? hostedUrl(handoff, p) : DEFAULT_APP_ORIGIN + p;
	};

	if (await probeHealth(t.baseUrl, { fetchImpl })) {
		const target = await destination();
		note('already up — opened the hosted app');
		openBrowser(target, { platform, spawnImpl });
		return 0;
	}

	const logPath = path.join(t.logsDir, 'server.log');
	const spawned = spawnServer({ logPath, spawnImpl });
	if (!spawned) {
		log(
			`[monster.work] could not start the server (is ${t.logsDir} writable?) — opening ${DEFAULT_APP_ORIGIN}/ anyway.`
		);
		note('spawn failed');
		openBrowser(`${DEFAULT_APP_ORIGIN}/`, { platform, spawnImpl });
		return 1;
	}

	const waited = await waitForHealth(t.baseUrl, { fetchImpl, ...wait });
	if (waited === null) {
		const why = portTakenInLog(logPath)
			? `port ${t.port} is taken but /healthz did not answer — see ${logPath}`
			: `the server did not answer within ${Math.round(START_TIMEOUT_MS / 1000)} s — see ${logPath}`;
		const target = await destination();
		log(`[monster.work] ${why}. Opening the hosted app anyway.`);
		note(`timeout (pid ${spawned.pid})`);
		openBrowser(target, { platform, spawnImpl });
		return 1;
	}

	const target = await destination();
	note(`up after ${waited} ms (pid ${spawned.pid}) — opened the hosted app`);
	openBrowser(target, { platform, spawnImpl });
	return 0;
}

// Only run the flow when invoked directly (the registry, `npm run launch`) — tests import the helpers.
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
	process.exitCode = await main();
}
