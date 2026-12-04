import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, api, connectionState, probeConnection, PROBE_TIMEOUT_MS } from '$lib/client/api';

// The pairing gate's decision table (gauntlet r4, A1/A4) — the hosted SPA never fakes a ledger.

const ORIGIN = 'http://127.0.0.1:5190';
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
	it('healthz throws → server-down (and the authed call is never made)', async () => {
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
		const f = fakeFetch({ [`${ORIGIN}/healthz`]: () => res(200), [`${ORIGIN}/api/settings`]: () => res(401, { error: 'pairing token missing or invalid' }) });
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
		const f = fakeFetch({ [`${ORIGIN}/healthz`]: () => res(200), [`${ORIGIN}/api/settings`]: () => res(200, { token: 'x' }) });
		expect(await connectionState({ prefix: ORIGIN, token: 'good', fetchImpl: f.impl })).toBe('paired');
	});

	it('settings refused unreadably (403 without CORS headers — the browser reports a failed fetch) → unpaired, the origin the reason', async () => {
		const f = fakeFetch({ [`${ORIGIN}/healthz`]: () => res(200), [`${ORIGIN}/api/settings`]: () => Promise.reject(new TypeError('Failed to fetch')) });
		expect(await probeConnection({ prefix: ORIGIN, token: 'good', fetchImpl: f.impl })).toEqual({ state: 'unpaired', detail: 'origin' });
		expect(await probeConnection({ prefix: ORIGIN, token: 'good', fetchImpl: fakeFetch({ [`${ORIGIN}/healthz`]: () => res(200), [`${ORIGIN}/api/settings`]: () => res(403, { error: 'origin not allowed' }) }).impl })).toEqual({ state: 'unpaired', detail: 'origin' });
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

describe('request — a 401 is the gate\'s, never a prompt', () => {
	it('throws ApiError(401, "pair") and makes exactly one call (no second try with a prompted token)', async () => {
		const f = fakeFetch({ [`/api/board`]: () => res(401, { error: 'pairing token missing or invalid' }) });
		const err = await api.board({ fetch: f.impl }).catch((e: unknown) => e);
		expect(err).toBeInstanceOf(ApiError);
		expect((err as ApiError).status).toBe(401);
		expect((err as ApiError).message).toBe('pair');
		expect(f.calls).toHaveLength(1);
	});

	it('any other refusal keeps the server\'s words', async () => {
		const f = fakeFetch({ [`/api/board`]: () => res(403, { error: 'origin not allowed' }) });
		await expect(api.board({ fetch: f.impl })).rejects.toMatchObject({ status: 403, message: 'origin not allowed' });
	});
});
