// scripts/start.mjs — the single-instance guard, with fetch and netstat behind mocks: no test
// starts a server, opens a browser or runs netstat. (vitest only collects src/**, so the test
// lives here and imports the script by relative path.)
import type { spawnSync } from 'node:child_process';
import { describe, expect, it, vi } from 'vitest';
import {
	SERVICE,
	decide,
	findPortOwner,
	foreignMessage,
	guard,
	parseNetstatListening,
	probeInstance
} from '../../../scripts/start.mjs';

/** What node throws when nothing listens: fetch failed, cause ECONNREFUSED. */
const refusedError = () => {
	const cause = Object.assign(new Error('connect ECONNREFUSED 127.0.0.1:47190'), { code: 'ECONNREFUSED' });
	return Object.assign(new TypeError('fetch failed'), { cause });
};
/** What AbortSignal.timeout throws: a DOMException named TimeoutError. */
const timeoutError = () => new DOMException('The operation was aborted due to timeout', 'TimeoutError');

/** A fetch stub with one fixed answer: a Response to return, or an error to throw. */
const fetchThat = (answer: () => Response | Promise<Response>) => vi.fn<typeof fetch>(async () => answer());
const fetchThrowing = (error: () => unknown) =>
	vi.fn<typeof fetch>(async () => {
		throw error();
	});

const json = (status: number, body: unknown) =>
	new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
/** Our own /healthz: 200, service monster.work. */
const us = () => json(200, { status: 'ok', service: SERVICE, schema: 4 });

/** Real `netstat -ano` shape: two listeners, a client row, and the IPv6 twin of the first. */
const NETSTAT = [
	'Active Connections',
	'',
	'  Proto  Local Address          Foreign Address        State           PID',
	'  TCP    127.0.0.1:47190         0.0.0.0:0              LISTENING       25380',
	'  TCP    127.0.0.1:47190         127.0.0.1:51234        ESTABLISHED     22222',
	'  TCP    127.0.0.1:5191         0.0.0.0:0              LISTENING       1111',
	'  TCP    [::1]:47190             [::]:0                 LISTENING       25380'
].join('\r\n');

type RunCall = (
	cmd: string,
	args: string[],
	opts: Record<string, unknown>
) => { status: number; stdout: string; stderr: string };
/** A spawnSync stub standing in for netstat / lsof: `stdout` is what findPortOwner parses. */
const tool = (stdout: string, status = 0) => {
	const impl = vi.fn<RunCall>(() => ({ status, stdout, stderr: '' }));
	return { impl, run: impl as unknown as typeof spawnSync };
};
const netstatHearingNothing = () =>
	tool('  TCP    127.0.0.1:5199         0.0.0.0:0              LISTENING       1\r\n');

describe('probeInstance', () => {
	it('reads the service field of a JSON healthz', async () => {
		const p = await probeInstance('http://127.0.0.1:47190', { fetchImpl: fetchThat(us) });
		expect(p).toEqual({
			kind: 'answered',
			status: 200,
			service: SERVICE,
			snippet: expect.stringContaining('"service":"monster.work"')
		});
	});
	it('keeps a JSON body without service, and a non-JSON page, as answered with service null', async () => {
		expect(await probeInstance('http://x', { fetchImpl: fetchThat(() => json(200, { status: 'ok' })) })).toMatchObject({
			kind: 'answered',
			status: 200,
			service: null
		});
		expect(
			await probeInstance('http://x', {
				fetchImpl: fetchThat(() => new Response('<h1>It works!</h1>', { status: 200 }))
			})
		).toMatchObject({
			kind: 'answered',
			status: 200,
			service: null,
			snippet: '<h1>It works!</h1>'
		});
	});
	it('tells a refused connection (nothing listens) from a hung one (stuck)', async () => {
		expect(await probeInstance('http://x', { fetchImpl: fetchThrowing(refusedError) })).toEqual({ kind: 'refused' });
		expect(await probeInstance('http://x', { fetchImpl: fetchThrowing(timeoutError) })).toEqual({
			kind: 'stuck',
			reason: 'TimeoutError'
		});
	});
});

describe('decide', () => {
	it('serves on a refused port and opens the browser when the answer is monster.work', () => {
		expect(decide({ kind: 'refused' })).toEqual({ action: 'serve' });
		expect(decide({ kind: 'answered', status: 200, service: SERVICE, snippet: '' })).toEqual({ action: 'open' });
	});
	it('refuses to bind on anything else and names the pid when netstat knows it', () => {
		const chief = { kind: 'answered' as const, status: 200, service: null, snippet: '{"status":"ok"}' };
		expect(decide(chief, 25380)).toEqual({ action: 'foreign', probe: chief, pid: 25380 });
		expect(decide({ kind: 'answered', status: 503, service: null, snippet: '' })).toMatchObject({
			action: 'foreign',
			pid: null
		});
		expect(decide({ kind: 'answered', status: 200, service: 'chief', snippet: '' }, 9)).toMatchObject({
			action: 'foreign',
			pid: 9
		});
	});
	it('counts a hang as foreign only when something is actually listening', () => {
		const stuck = { kind: 'stuck' as const, reason: 'TimeoutError' };
		expect(decide(stuck, null)).toEqual({ action: 'serve' });
		expect(decide(stuck, 4242)).toEqual({ action: 'foreign', probe: stuck, pid: 4242 });
	});
});

describe('parseNetstatListening / findPortOwner', () => {
	it('finds the LISTENING pid for the port, IPv4 or IPv6, and ignores client rows and other ports', () => {
		expect(parseNetstatListening(NETSTAT, 47190)).toBe(25380);
		expect(parseNetstatListening(NETSTAT, 5191)).toBe(1111);
		expect(parseNetstatListening(NETSTAT, 5999)).toBeNull();
		expect(parseNetstatListening('', 47190)).toBeNull();
	});
	it('is what findPortOwner reads off netstat -ano on Windows, and null when netstat fails', () => {
		const { impl, run } = tool(NETSTAT);
		expect(findPortOwner(47190, { run, platform: 'win32' })).toBe(25380);
		expect(impl).toHaveBeenCalledWith(
			'netstat',
			['-ano'],
			expect.objectContaining({ encoding: 'utf8', windowsHide: true })
		);
		expect(findPortOwner(47190, { run: tool('', 1).run, platform: 'win32' })).toBeNull();
	});
	it('asks lsof elsewhere, taking the first pid it prints', () => {
		const { impl, run } = tool('4242\n4242\n');
		expect(findPortOwner(47190, { run, platform: 'darwin' })).toBe(4242);
		expect(impl).toHaveBeenCalledWith('lsof', ['-nP', '-iTCP:47190', '-sTCP:LISTEN', '-t'], expect.any(Object));
		expect(findPortOwner(47190, { run: tool('').run, platform: 'darwin' })).toBeNull();
	});
});

describe('foreignMessage', () => {
	it('names the port, what answered, the pid, and that nothing was killed', () => {
		const msg = foreignMessage({ port: 47190 }, { kind: 'answered', status: 200, service: null, snippet: '' }, 25380);
		expect(msg).toContain('port 47190 is taken');
		expect(msg).toContain('answered 200 with an unknown body (pid 25380)');
		expect(msg).toContain('Nothing was killed');
		expect(foreignMessage({ port: 47190 }, { kind: 'stuck', reason: 'TimeoutError' }, null)).toContain(
			'did not answer (TimeoutError)'
		);
		expect(
			foreignMessage({ port: 47190 }, { kind: 'answered', status: 200, service: 'chief', snippet: '' }, 7)
		).toContain('as service "chief" (pid 7)');
	});
});

describe('guard', () => {
	const ENV = { HOST: '127.0.0.1', PORT: '47190' };
	it('returns null (serve) when the port is free — no netstat, no message', async () => {
		const { impl: run, run: netstat } = tool(NETSTAT);
		const log = vi.fn();
		expect(await guard(ENV, { fetchImpl: fetchThrowing(refusedError), run: netstat, log })).toBeNull();
		expect(run).not.toHaveBeenCalled();
		expect(log).not.toHaveBeenCalled();
	});
	it('returns 0 and starts nothing when monster.work already answers — without consulting netstat', async () => {
		const { impl: run, run: netstat } = tool(NETSTAT);
		const log = vi.fn();
		expect(await guard(ENV, { fetchImpl: fetchThat(us), run: netstat, log })).toBe(0);
		expect(run).not.toHaveBeenCalled();
		expect(log).toHaveBeenCalledWith(expect.stringContaining('already up at http://127.0.0.1:47190'));
		expect(log).toHaveBeenCalledWith(expect.stringContaining('https://app.monster.work'));
	});
	it('names the pid and returns 1 when something else answers — and kills nothing, opens nothing', async () => {
		const { run } = tool(NETSTAT);
		const log = vi.fn();
		expect(await guard(ENV, { fetchImpl: fetchThat(() => json(200, { status: 'ok' })), run, log })).toBe(1);
		expect(log).toHaveBeenCalledWith(expect.stringContaining('(pid 25380)'));
	});
	it('serves when the probe hangs but nothing is listening; refuses when something is', async () => {
		expect(
			await guard(ENV, {
				fetchImpl: fetchThrowing(timeoutError),
				run: netstatHearingNothing().run,
				log: vi.fn()
			})
		).toBeNull();
		const log = vi.fn();
		expect(await guard(ENV, { fetchImpl: fetchThrowing(timeoutError), run: tool(NETSTAT).run, log })).toBe(1);
		expect(log).toHaveBeenCalledWith(expect.stringContaining('did not answer (TimeoutError) (pid 25380)'));
	});
});
