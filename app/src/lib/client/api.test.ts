import { afterEach, describe, expect, it, vi } from 'vitest';
import {
	ApiError,
	api,
	connectionState,
	connectionTracker,
	health,
	probeConnection,
	PROBE_TIMEOUT_MS
} from '$lib/client/api';

// The pairing gate's decision table (gauntlet r4, A1/A4) — the hosted SPA never fakes a ledger.

const ORIGIN = 'http://127.0.0.1:47190';
const res = (status: number, body: unknown = {}) =>
	new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

/** A fetch that answers each path in turn; an unknown path is a test bug. */
function fakeFetch(routes: Record<string, () => Response | Promise<Response> | never>) {
	const calls: Array<{ url: string; headers: Headers }> = [];
	const impl: typeof fetch = async (input, init) => {
		const url = String(input);
		calls.push({ url, headers: new Headers(init?.headers) });
		const route = routes[url];
		if (!route) throw new Error(`unexpected fetch ${url}`);
		return route();
	};
	return { impl, calls };
}

afterEach(() => vi.useRealTimers());

describe('connectionState — the decision table', () => {
	it('healthz throws (a TypeError — also what a denied local-network permission looks like) → server-down, and the authed call is never made', async () => {
		const f = fakeFetch({ [`${ORIGIN}/healthz`]: () => Promise.reject(new TypeError('Failed to fetch')) });
		expect(await connectionState({ prefix: ORIGIN, fetchImpl: f.impl })).toBe('server-down');
		expect(f.calls).toHaveLength(1);
	});

	it('healthz hangs past the deadline → server-down', async () => {
		const f = fakeFetch({ [`${ORIGIN}/healthz`]: () => new Promise<Response>(() => {}) });
		expect(await connectionState({ prefix: ORIGIN, fetchImpl: f.impl, timeoutMs: 20 })).toBe('server-down');
	});

	it('healthz answers but is unhealthy (503) → server-down', async () => {
		const f = fakeFetch({ [`${ORIGIN}/healthz`]: () => res(503, { status: 'unhealthy' }) });
		expect(await connectionState({ prefix: ORIGIN, fetchImpl: f.impl })).toBe('server-down');
	});

	it('healthz ok + settings 401, no token → unpaired, and the token header was not sent', async () => {
		const f = fakeFetch({
			[`${ORIGIN}/healthz`]: () => res(200),
			[`${ORIGIN}/api/settings`]: () => res(401, { error: 'pairing token missing or invalid' })
		});
		const p = await probeConnection({ prefix: ORIGIN, token: null, fetchImpl: f.impl });
		expect(p).toEqual({ state: 'unpaired', detail: null });
		expect(f.calls[1].headers.has('x-monster-token')).toBe(false);
	});

	it('healthz ok + settings 401 with a token → unpaired: the stored or entered token was refused', async () => {
		const f = fakeFetch({ [`${ORIGIN}/healthz`]: () => res(200), [`${ORIGIN}/api/settings`]: () => res(401) });
		const p = await probeConnection({ prefix: ORIGIN, token: 'wrong', fetchImpl: f.impl });
		expect(p).toEqual({ state: 'unpaired', detail: 'wrong-token' });
		expect(f.calls[1].headers.get('x-monster-token')).toBe('wrong');
	});

	it('settings 200 → paired', async () => {
		const f = fakeFetch({
			[`${ORIGIN}/healthz`]: () => res(200),
			[`${ORIGIN}/api/settings`]: () => res(200, { token: 'x' })
		});
		expect(await connectionState({ prefix: ORIGIN, token: 'good', fetchImpl: f.impl })).toBe('paired');
	});

	it('settings refused unreadably (403 without CORS headers — the browser reports a failed fetch) → unpaired, the origin the reason', async () => {
		const f = fakeFetch({
			[`${ORIGIN}/healthz`]: () => res(200),
			[`${ORIGIN}/api/settings`]: () => Promise.reject(new TypeError('Failed to fetch'))
		});
		expect(await probeConnection({ prefix: ORIGIN, token: 'good', fetchImpl: f.impl })).toEqual({
			state: 'unpaired',
			detail: 'origin'
		});
		expect(
			await probeConnection({
				prefix: ORIGIN,
				token: 'good',
				fetchImpl: fakeFetch({
					[`${ORIGIN}/healthz`]: () => res(200),
					[`${ORIGIN}/api/settings`]: () => res(403, { error: 'origin not allowed' })
				}).impl
			})
		).toEqual({ state: 'unpaired', detail: 'origin' });
	});

	it('no prefix (the local server) → always paired, and nothing is fetched', async () => {
		const impl = vi.fn() as unknown as typeof fetch;
		expect(await connectionState({ prefix: '', fetchImpl: impl })).toBe('paired');
		expect(impl).not.toHaveBeenCalled();
	});

	it('the deadline is 2.5 s by default', () => {
		expect(PROBE_TIMEOUT_MS).toBe(2500);
	});
});

describe('connectionTracker — probing before the first result (gauntlet r5, 1d)', () => {
	/** A healthz that answers only once the test releases it. */
	function held() {
		let release!: (r: Response) => void;
		const f = fakeFetch({
			[`${ORIGIN}/healthz`]: () => new Promise<Response>((resolve) => (release = resolve)),
			[`${ORIGIN}/api/settings`]: () => res(200)
		});
		return { ...f, release: (r: Response) => release(r) };
	}

	it("is 'probing' until the first probe answers, then mirrors every new probe through onChange", async () => {
		const f = held();
		const seen: string[] = [];
		const t = connectionTracker({ prefix: ORIGIN, fetchImpl: f.impl, onChange: (p) => seen.push(p.state) });
		expect(t.state).toBe('probing');
		expect(t.probe).toEqual({ state: 'probing', detail: null });
		const p = t.probeNow();
		// the request is out, nothing has come back: still probing
		expect(t.state).toBe('probing');
		expect(seen).toEqual([]);
		f.release(res(200));
		expect(await p).toEqual({ state: 'paired', detail: null });
		expect(t.state).toBe('paired');
		expect(seen).toEqual(['paired']);
	});

	it('after the first result the word is the probe’s: server-down, unpaired, paired', async () => {
		const seen: string[] = [];
		const f = fakeFetch({
			[`${ORIGIN}/healthz`]: () => res(200),
			[`${ORIGIN}/api/settings`]: () => res(401)
		});
		const t = connectionTracker({ prefix: ORIGIN, fetchImpl: f.impl, onChange: (p) => seen.push(p.state) });
		expect((await t.probeNow('wrong')).detail).toBe('wrong-token');
		expect(t.state).toBe('unpaired');
		const down = connectionTracker({
			prefix: ORIGIN,
			fetchImpl: fakeFetch({ [`${ORIGIN}/healthz`]: () => Promise.reject(new TypeError('Failed to fetch')) }).impl
		});
		await down.probeNow();
		expect(down.state).toBe('server-down');
		expect(seen).toEqual(['unpaired']);
	});

	it('a background probe joins the one in flight — one pair of requests', async () => {
		const f = held();
		const t = connectionTracker({ prefix: ORIGIN, fetchImpl: f.impl });
		const first = t.probeNow();
		const second = t.probeNow();
		expect(second).toBe(first);
		f.release(res(200));
		expect(await second).toEqual({ state: 'paired', detail: null });
		expect(f.calls).toHaveLength(2);
	});

	it('an entered token is always tried — never joined onto a background probe, so the answer is about that token', async () => {
		// healthz answers after a short delay, so a background probe is still in flight when the token arrives
		const slow = () => new Promise<Response>((resolve) => setTimeout(() => resolve(res(200)), 30));
		const f = fakeFetch({ [`${ORIGIN}/healthz`]: slow, [`${ORIGIN}/api/settings`]: () => res(200) });
		const t = connectionTracker({ prefix: ORIGIN, fetchImpl: f.impl });
		const background = t.probeNow();
		const entered = t.probeNow('typed-in');
		expect(entered).not.toBe(background);
		expect((await entered).state).toBe('paired');
		expect(f.calls.filter((c) => c.url.endsWith('/healthz'))).toHaveLength(2);
		// one settings call carried the entered token, the other carried none — never the two confused
		expect(
			new Set(f.calls.filter((c) => c.url.endsWith('/api/settings')).map((c) => c.headers.get('x-monster-token')))
		).toEqual(new Set(['typed-in', null]));
		expect((await background).state).toBe('paired');
	});
});

describe('health — the public liveness bit', () => {
	it('reads status, service and the schema version, and sends no auth header', async () => {
		const f = fakeFetch({ '/healthz': () => res(200, { status: 'ok', service: 'monster.work', schema: 4 }) });
		expect(await health({ fetch: f.impl })).toEqual({ status: 'ok', service: 'monster.work', schema: 4 });
		expect(f.calls[0].headers.has('x-monster-token')).toBe(false);
		expect(api.health).toBe(health);
	});

	it('an unhealthy answer is an ApiError, never a half-read body', async () => {
		const f = fakeFetch({ '/healthz': () => res(503, { status: 'unhealthy' }) });
		await expect(health({ fetch: f.impl })).rejects.toMatchObject({ status: 503, message: 'healthz answered 503' });
	});
});

describe("request — a 401 is the gate's, never a prompt", () => {
	it('throws ApiError(401, "pair") and makes exactly one call (no second try with a prompted token)', async () => {
		const f = fakeFetch({ [`/api/board`]: () => res(401, { error: 'pairing token missing or invalid' }) });
		const err = await api.board({ fetch: f.impl }).catch((e: unknown) => e);
		expect(err).toBeInstanceOf(ApiError);
		expect((err as ApiError).status).toBe(401);
		expect((err as ApiError).message).toBe('pair');
		expect(f.calls).toHaveLength(1);
	});

	it("any other refusal keeps the server's words", async () => {
		const f = fakeFetch({ [`/api/board`]: () => res(403, { error: 'origin not allowed' }) });
		await expect(api.board({ fetch: f.impl })).rejects.toMatchObject({ status: 403, message: 'origin not allowed' });
	});
});
