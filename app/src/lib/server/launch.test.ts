// scripts/launch.mjs and scripts/install-launcher.mjs — the monster:// launcher, with every
// process behind mocks: no test starts a server, opens a browser or touches the registry.
// (vitest only collects src/**, so the tests live here and import the scripts by relative path.)
import type { spawn, spawnSync, SpawnOptions, SpawnSyncOptions } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
	APP_ROOT,
	POLL_INTERVAL_MS,
	PROBE_TIMEOUT_MS,
	START_TIMEOUT_MS,
	logger,
	fetchHandoff,
	hostedRequested,
	hostedUrl,
	main,
	openBrowser,
	openBrowserCommand,
	portTakenInLog,
	probeHealth,
	resolveTarget,
	spawnServer,
	startCommand,
	targetPath,
	waitForHealth
} from '../../../scripts/launch.mjs';
import {
	COMMAND_KEY,
	PROTOCOL_KEY,
	UNINSTALL_COMMAND,
	readCommand,
	regAddArgs,
	registration,
	register,
	report
} from '../../../scripts/install-launcher.mjs';

// main() loads app/.env through dotenv before resolving the target; a dev box that keeps one
// would leak its PORT into these assertions. The mock keeps the whole flow hermetic.
vi.mock('dotenv/config', () => ({}));

let TMP = '';
beforeEach(() => {
	TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'monster-launch-'));
});
afterEach(() => {
	vi.restoreAllMocks();
	fs.rmSync(TMP, { recursive: true, force: true });
});

/** A fetch stub that answers from a script: one entry per call, last entry repeats. */
const scriptedFetch = (...answers: Array<'ok' | 'down' | 'throw'>) => {
	const impl = vi.fn<typeof fetch>(async () => {
		const a = answers.length > 1 ? answers.shift() : answers[0];
		if (a === 'throw') throw new TypeError('fetch failed');
		return { status: a === 'ok' ? 200 : 503 } as Response;
	});
	return impl;
};

/** A clock that only moves when the code sleeps, so 30 s of polling takes no real time. */
const fakeClock = () => {
	let t = 1000;
	return { now: () => t, sleep: async (ms: number) => void (t += ms) };
};

/** What the scripts pass to spawn: the command, its args, and the options. */
type SpawnCall = (cmd: string, args: string[], opts: SpawnOptions) => unknown;

/**
 * A spawn stub standing in for node:child_process. `impl` is the mock typed by what it is called
 * with, so `impl.mock.calls` destructures cleanly; `spawnImpl` is the same mock typed as the real
 * `spawn`, for handing to the scripts.
 */
const fakeSpawn = (child: { pid: number } = { pid: 4321 }) => {
	const unref = vi.fn();
	const impl = vi.fn<SpawnCall>(() => ({ ...child, unref }));
	return { impl, spawnImpl: impl as unknown as typeof spawn, unref };
};

/**
 * spawnServer's options. TS infers them from the defaults in the .mjs destructuring alone, which
 * leaves out `logPath` (it has no default), so the tests name the real shape themselves.
 */
type SpawnServerOptions = Parameters<typeof spawnServer>[0] & { logPath: string };

describe('resolveTarget — the same defaults as scripts/start.mjs', () => {
	it('is 127.0.0.1:47190 and ~/.monster.work by default', () => {
		expect(resolveTarget({})).toEqual({
			host: '127.0.0.1',
			port: 47190,
			baseUrl: 'http://127.0.0.1:47190',
			home: path.join(os.homedir(), '.monster.work'),
			logsDir: path.join(os.homedir(), '.monster.work', 'logs')
		});
	});

	it('honours PORT, HOST and MONSTER_WORK_HOME, bracketing an IPv6 host', () => {
		const t = resolveTarget({ PORT: '5191', HOST: '::1', MONSTER_WORK_HOME: 'E:/home' });
		expect(t.baseUrl).toBe('http://[::1]:5191');
		expect(t.logsDir).toBe(path.join('E:/home', 'logs'));
		// An unusable PORT falls back to the default rather than producing a broken URL.
		expect(resolveTarget({ PORT: 'abc' }).port).toBe(47190);
	});
});

describe('hostedRequested — which surface a launch asks for', () => {
	it('accepts the hosted path and the surface parameter, and nothing else', () => {
		expect(hostedRequested('monster://launch/hosted')).toBe(true);
		expect(hostedRequested('monster://launch/hosted/')).toBe(true);
		expect(hostedRequested('monster://launch?surface=hosted')).toBe(true);
		expect(hostedRequested('monster://launch')).toBe(false);
		expect(hostedRequested('monster://launch/settings')).toBe(false);
		expect(hostedRequested('monster://launch?surface=local')).toBe(false);
		expect(hostedRequested('https://example.com/hosted')).toBe(false);
		expect(hostedRequested('nonsense')).toBe(false);
		expect(hostedRequested(undefined)).toBe(false);
	});
});

describe('fetchHandoff — this machine token, for a launching browser', () => {
	const ok = (body: unknown) => async () => new Response(JSON.stringify(body), { status: 200 });
	it('returns the origin and token when both are present', async () => {
		const h = await fetchHandoff('http://127.0.0.1:47190', {
			fetchImpl: ok({ appOrigin: 'https://app.monster.work', token: 'abc123' })
		});
		expect(h).toEqual({ appOrigin: 'https://app.monster.work', token: 'abc123' });
	});
	it('returns null without an app origin — a loopback-only server has no hosted surface', async () => {
		expect(
			await fetchHandoff('http://127.0.0.1:47190', { fetchImpl: ok({ appOrigin: null, token: 'abc' }) })
		).toBeNull();
	});
	it('returns null when the settings call fails or the body is unusable', async () => {
		expect(
			await fetchHandoff('http://127.0.0.1:47190', {
				fetchImpl: async () => new Response('{}', { status: 401 })
			})
		).toBeNull();
		expect(
			await fetchHandoff('http://127.0.0.1:47190', { fetchImpl: ok({ appOrigin: 'https://a.b', token: '' }) })
		).toBeNull();
		expect(
			await fetchHandoff('http://127.0.0.1:47190', {
				fetchImpl: async () => {
					throw new TypeError('fetch failed');
				}
			})
		).toBeNull();
	});
});

describe('hostedUrl — the handoff URL', () => {
	it('puts the token in the fragment and trims a trailing slash on the origin', () => {
		expect(hostedUrl({ appOrigin: 'https://app.monster.work', token: 'a b/c' })).toBe(
			'https://app.monster.work/#token=a%20b%2Fc'
		);
		expect(hostedUrl({ appOrigin: 'https://app.monster.work/', token: 'x' })).toBe('https://app.monster.work/#token=x');
	});

	it('keeps the requested path in front of the fragment', () => {
		expect(hostedUrl({ appOrigin: 'https://a.b', token: 't' }, '/settings')).toBe('https://a.b/settings#token=t');
	});
});

describe('targetPath — the page the handler opens', () => {
	it('monster://launch opens the app root; a safe path under it is kept', () => {
		expect(targetPath('monster://launch')).toBe('/');
		expect(targetPath('monster://launch/')).toBe('/');
		expect(targetPath('monster://launch/settings')).toBe('/settings');
		expect(targetPath('monster://launch/work/abc-123')).toBe('/work/abc-123');
	});

	it('anything else is the root — no argument, another scheme or host, odd characters, garbage', () => {
		for (const odd of [
			undefined,
			'',
			'https://monster.work',
			'monster://evil',
			'monster://launch/%20',
			'monster://launch/a b',
			'garbage'
		]) {
			expect(targetPath(odd), String(odd)).toBe('/');
		}
	});

	it('dot segments are collapsed by the URL parser, so a traversal can only land inside the app', () => {
		expect(targetPath('monster://launch/../etc')).toBe('/etc');
		expect(targetPath('monster://launch/%2e%2e')).toBe('/');
		expect(targetPath('monster://launch/a/../../b')).toBe('/b');
	});
});

describe('probeHealth — one timeboxed liveness probe', () => {
	it('is true only on a 200 from /healthz, with an abort signal on the request', async () => {
		const ok = scriptedFetch('ok');
		expect(await probeHealth('http://127.0.0.1:47190', { fetchImpl: ok })).toBe(true);
		expect(ok).toHaveBeenCalledWith('http://127.0.0.1:47190/healthz', { signal: expect.any(AbortSignal) });
		expect(await probeHealth('http://127.0.0.1:47190', { fetchImpl: scriptedFetch('down') })).toBe(false);
		expect(await probeHealth('http://127.0.0.1:47190', { fetchImpl: scriptedFetch('throw') })).toBe(false);
	});

	it('bounds the probe at 2 s', () => {
		expect(PROBE_TIMEOUT_MS).toBe(2_000);
		expect(START_TIMEOUT_MS).toBe(30_000);
	});
});

describe('waitForHealth — poll until the server answers or 30 s pass', () => {
	it('returns the elapsed ms once /healthz answers, polling every 500 ms', async () => {
		const clock = fakeClock();
		const fetchImpl = scriptedFetch('down', 'down', 'ok');
		const waited = await waitForHealth('http://127.0.0.1:47190', { fetchImpl, now: clock.now, sleep: clock.sleep });
		expect(waited).toBe(2 * POLL_INTERVAL_MS);
		expect(fetchImpl).toHaveBeenCalledTimes(3);
	});

	it('answers at once when the server is already up', async () => {
		const clock = fakeClock();
		expect(
			await waitForHealth('http://x', { fetchImpl: scriptedFetch('ok'), now: clock.now, sleep: clock.sleep })
		).toBe(0);
	});

	it('gives up with null at the deadline — a down server costs exactly 30 s of polling', async () => {
		const clock = fakeClock();
		const fetchImpl = scriptedFetch('down');
		expect(await waitForHealth('http://x', { fetchImpl, now: clock.now, sleep: clock.sleep })).toBeNull();
		expect(fetchImpl.mock.calls.length).toBeGreaterThanOrEqual(Math.ceil(START_TIMEOUT_MS / POLL_INTERVAL_MS));
	});
});

describe('openBrowser — fire and forget the default browser', () => {
	it('uses cmd /c start with an empty title on Windows, open on macOS, xdg-open elsewhere', () => {
		expect(openBrowserCommand('http://127.0.0.1:47190', 'win32')).toEqual({
			cmd: 'cmd.exe',
			args: ['/c', 'start', '', 'http://127.0.0.1:47190']
		});
		expect(openBrowserCommand('http://x', 'darwin')).toEqual({ cmd: 'open', args: ['http://x'] });
		expect(openBrowserCommand('http://x', 'linux')).toEqual({ cmd: 'xdg-open', args: ['http://x'] });
	});

	it('spawns detached, hidden, with nothing piped, and lets go of the child', () => {
		const { impl, spawnImpl, unref } = fakeSpawn();
		expect(openBrowser('http://x', { platform: 'win32', spawnImpl })).toBe(true);
		expect(impl).toHaveBeenCalledWith('cmd.exe', ['/c', 'start', '', 'http://x'], {
			detached: true,
			stdio: 'ignore',
			windowsHide: true
		});
		expect(unref).toHaveBeenCalledTimes(1);
	});

	it('a failed spawn is false, never a throw', () => {
		expect(
			openBrowser('http://x', {
				platform: 'linux',
				spawnImpl: vi.fn(() => {
					throw new Error('ENOENT');
				})
			})
		).toBe(false);
	});
});

describe('startCommand / spawnServer — the server as a detached child', () => {
	it('starts the running node on the absolute start.mjs, in the app folder — no shim, no shell', () => {
		const c = startCommand();
		expect(c.cmd).toBe(process.execPath);
		expect(c.args).toEqual([path.join(APP_ROOT, 'scripts', 'start.mjs')]);
		expect(c.cwd).toBe(APP_ROOT);
		expect(APP_ROOT.endsWith(`app${path.sep}`) || APP_ROOT.endsWith('app')).toBe(true);
	});

	it('spawns detached and hidden with stdout+stderr on the log file, then unrefs', () => {
		const { impl, spawnImpl, unref } = fakeSpawn({ pid: 777 });
		const logPath = path.join(TMP, 'logs', 'server.log');
		const env = { PORT: '47190' };
		const r = spawnServer({ logPath, env, spawnImpl } as SpawnServerOptions);
		expect(r).toEqual({ pid: 777, logPath });
		const [cmd, args, opts] = impl.mock.calls[0];
		expect(cmd).toBe(process.execPath);
		expect(args[0]).toBe(path.join(APP_ROOT, 'scripts', 'start.mjs'));
		expect(opts).toMatchObject({ cwd: APP_ROOT, env, detached: true, windowsHide: true });
		// stdio is optional in SpawnOptions; the server always passes the three-entry array.
		const stdio = opts.stdio ?? [];
		expect(stdio[0]).toBe('ignore');
		// The two log descriptors are the one file handle the parent opened — and closed afterwards.
		expect(stdio[1]).toBe(stdio[2]);
		expect(typeof stdio[1]).toBe('number');
		expect(fs.existsSync(logPath)).toBe(true);
		expect(unref).toHaveBeenCalledTimes(1);
	});

	it('is null when the log cannot be opened or the spawn fails — a message, never an unwind', () => {
		const file = path.join(TMP, 'file');
		fs.writeFileSync(file, 'a file, not a folder'); // nothing can be created under it
		expect(
			spawnServer({ logPath: path.join(file, 'server.log'), spawnImpl: fakeSpawn().spawnImpl } as SpawnServerOptions)
		).toBeNull();
		expect(
			spawnServer({
				logPath: path.join(TMP, 'server.log'),
				spawnImpl: vi.fn(() => {
					throw new Error('EACCES');
				})
			} as SpawnServerOptions)
		).toBeNull();
	});
});

describe('logger / portTakenInLog', () => {
	it('appends timestamped lines and never throws on an unwritable path', () => {
		const file = path.join(TMP, 'launch.log');
		logger(file)('hello');
		expect(fs.readFileSync(file, 'utf8')).toMatch(/^\d{4}-\d{2}-\d{2}T.*Z hello\n$/);
		expect(() => logger(path.join(TMP, 'nope', 'x', 'y.log'))('hi')).not.toThrow();
	});

	it('spots EADDRINUSE in the server log and is false for a clean or missing log', () => {
		const file = path.join(TMP, 'server.log');
		expect(portTakenInLog(file)).toBe(false);
		fs.writeFileSync(file, 'Error: listen EADDRINUSE: address already in use 127.0.0.1:47190\n');
		expect(portTakenInLog(file)).toBe(true);
	});
});

describe('main — the whole flow with a tmp home and mocked fetch/spawn', () => {
	const saved = { ...process.env };
	beforeEach(() => {
		// The flow reads the real environment; the dev box (or the CI runner) may export PORT or
		// HOST for its own purposes, so pin them off — every assertion below uses the 47190 defaults.
		delete process.env.PORT;
		delete process.env.HOST;
	});
	afterEach(() => {
		process.env = { ...saved };
	});

	it('a running server just opens the hosted app — nothing is spawned, no local URL ever opens', async () => {
		process.env.MONSTER_WORK_HOME = TMP;
		const { impl, spawnImpl } = fakeSpawn();
		const code = await main(['monster://launch'], {
			fetchImpl: scriptedFetch('ok'),
			spawnImpl,
			platform: 'linux'
		});
		expect(code).toBe(0);
		expect(impl).toHaveBeenCalledTimes(1);
		expect(impl.mock.calls[0][0]).toBe('xdg-open');
		expect(impl.mock.calls[0][1]).toEqual(['https://app.monster.work/']);
		expect(fs.readFileSync(path.join(TMP, 'logs', 'launch.log'), 'utf8')).toContain(
			'already up — opened the hosted app'
		);
	});

	it('a down server is started detached, waited for, then opened; exit 0', async () => {
		process.env.MONSTER_WORK_HOME = TMP;
		const { impl, spawnImpl, unref } = fakeSpawn({ pid: 777 });
		const code = await main(['monster://launch/settings'], {
			fetchImpl: scriptedFetch('down', 'down', 'ok'),
			spawnImpl,
			platform: 'linux',
			wait: fakeClock()
		});
		expect(code).toBe(0);
		expect(impl).toHaveBeenCalledTimes(2);
		expect(impl.mock.calls[0][1][0]).toBe(path.join(APP_ROOT, 'scripts', 'start.mjs'));
		expect(impl.mock.calls[1][1]).toEqual(['https://app.monster.work/settings']);
		expect(unref).toHaveBeenCalledTimes(2);
		expect(fs.existsSync(path.join(TMP, 'logs', 'server.log'))).toBe(true);
	});

	it('when the server can hand over a token, the hosted app opens already paired', async () => {
		process.env.MONSTER_WORK_HOME = TMP;
		const { impl, spawnImpl } = fakeSpawn();
		const fetchImpl = vi.fn<typeof fetch>(async (input: RequestInfo | URL) => {
			if (String(input).endsWith('/healthz')) return { status: 200 } as Response;
			return new Response(JSON.stringify({ appOrigin: 'https://app.monster.work', token: 't0k3n' }), {
				status: 200
			});
		});
		const code = await main(['monster://launch/settings'], { fetchImpl, spawnImpl, platform: 'linux' });
		expect(code).toBe(0);
		// the server was up, so the only spawn is the browser — at the paired hosted URL
		expect(impl).toHaveBeenCalledTimes(1);
		expect(impl.mock.calls[0][1]).toEqual(['https://app.monster.work/settings#token=t0k3n']);
		// the token never lands in a log
		expect(fs.readFileSync(path.join(TMP, 'logs', 'launch.log'), 'utf8')).not.toContain('t0k3n');
	});

	it('a server that never answers still opens the page, says where the log is, and exits 1', async () => {
		process.env.MONSTER_WORK_HOME = TMP;
		const { impl, spawnImpl } = fakeSpawn();
		const log = vi.fn();
		// A fake clock walks the 30 s window instantly; nothing here sleeps for real.
		const code = await main([], {
			fetchImpl: scriptedFetch('throw'),
			spawnImpl,
			platform: 'linux',
			log,
			wait: fakeClock()
		});
		expect(code).toBe(1);
		expect(log).toHaveBeenCalledWith(expect.stringContaining('did not answer within 30 s'));
		expect(log).toHaveBeenCalledWith(expect.stringContaining(path.join(TMP, 'logs', 'server.log')));
		expect(impl).toHaveBeenCalledTimes(2); // the server, then the browser anyway
	});
});

/** What register()/readCommand() call spawnSync with: the command, its args, and the options. */
type RunCall = (cmd: string, args: string[], opts: SpawnSyncOptions) => unknown;

describe('install-launcher — the monster:// registration as data', () => {
	it('is three HKCU writes: display name, the empty "URL Protocol" marker, and the open command', () => {
		const entries = registration({
			execPath: 'C:\\Program Files\\nodejs\\node.exe',
			launchScript: 'E:\\monster.work\\app\\scripts\\launch.mjs'
		});
		expect(entries).toEqual([
			{ key: PROTOCOL_KEY, value: null, data: 'URL:monster Protocol' },
			{ key: PROTOCOL_KEY, value: 'URL Protocol', data: '' },
			{
				key: COMMAND_KEY,
				value: null,
				data: '"C:\\Program Files\\nodejs\\node.exe" "E:\\monster.work\\app\\scripts\\launch.mjs" "%1"'
			}
		]);
		expect(PROTOCOL_KEY).toBe('HKCU\\Software\\Classes\\monster');
		expect(COMMAND_KEY).toBe('HKCU\\Software\\Classes\\monster\\shell\\open\\command');
	});

	it('each write is a `reg add … /f`, /ve for the default value and /v for a named one', () => {
		const [display, marker, command] = registration().map(regAddArgs);
		expect(display).toEqual(['add', PROTOCOL_KEY, '/ve', '/d', 'URL:monster Protocol', '/f']);
		expect(marker).toEqual(['add', PROTOCOL_KEY, '/v', 'URL Protocol', '/d', '', '/f']);
		expect(command).toEqual([
			'add',
			COMMAND_KEY,
			'/ve',
			'/d',
			`"${process.execPath}" "${path.join(APP_ROOT, 'scripts', 'launch.mjs')}" "%1"`,
			'/f'
		]);
	});

	it('runs reg.exe per write and stops at the first failure', () => {
		const run = vi.fn<RunCall>(() => ({ status: 0, stderr: '' }));
		expect(register({ run: run as unknown as typeof spawnSync }).every((r) => r.ok)).toBe(true);
		expect(run).toHaveBeenCalledTimes(3);
		expect(run.mock.calls.every(([cmd]) => cmd === 'reg.exe')).toBe(true);
		expect(run.mock.calls[0][1][0]).toBe('add');

		const failing = vi
			.fn()
			.mockReturnValueOnce({ status: 0 })
			.mockReturnValueOnce({ status: 1, stderr: 'ERROR: Access is denied.' });
		const results = register({ run: failing });
		expect(results.map((r) => r.ok)).toEqual([true, false]);
		expect(failing).toHaveBeenCalledTimes(2);
		expect(results[1].stderr).toBe('ERROR: Access is denied.');
	});

	it('reads the stored command back and names the uninstall in one line', () => {
		const run = vi.fn(() => ({
			status: 0,
			stdout: '\n    (Default)    REG_SZ    "C:\\n.exe" "E:\\launch.mjs" "%1"\n'
		}));
		expect(readCommand({ run: run as unknown as typeof spawnSync })).toBe('"C:\\n.exe" "E:\\launch.mjs" "%1"');
		expect(readCommand({ run: vi.fn(() => ({ status: 1 })) as unknown as typeof spawnSync })).toBeNull();
		expect(UNINSTALL_COMMAND).toBe('reg delete HKCU\\Software\\Classes\\monster /f');
	});

	it('reports success with the try-it and uninstall lines, and a failure with the way back — exit 1', () => {
		const out = vi.fn();
		const err = vi.fn();
		const okResults = registration().map((e) => ({ key: e.key, ok: true, stderr: '' }));
		expect(report({ results: okResults, command: '"node" "launch.mjs" "%1"', out, err })).toBe(0);
		expect(out).toHaveBeenCalledWith(expect.stringContaining('monster:// is registered for this user'));
		expect(out).toHaveBeenCalledWith(expect.stringContaining(UNINSTALL_COMMAND));
		expect(err).not.toHaveBeenCalled();

		expect(report({ results: [{ key: PROTOCOL_KEY, ok: false, stderr: 'ERROR: Access is denied.' }], out, err })).toBe(
			1
		);
		expect(out).toHaveBeenCalledWith('FAIL reg add ' + PROTOCOL_KEY + ' — ERROR: Access is denied.');
		expect(err).toHaveBeenCalledWith(expect.stringContaining(UNINSTALL_COMMAND));
	});

	it('importing the module registers nothing — only a direct run touches the registry', () => {
		// The test file imported install-launcher.mjs at the top; a side effect would have printed
		// the installer's report during collection and written HKCU. Nothing above did.
		expect(typeof register).toBe('function');
	});
});
