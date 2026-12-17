import { afterAll, describe, expect, it, vi } from 'vitest';
import type { Handle } from '@sveltejs/kit';

// The hook's own wiring, with every server dependency mocked: the decision table is in gate.ts
// (gate.test.ts); here we assert the HTTP it produces — statuses, CORS headers, fail-closed paths.
// `building` is kit's live binding (set_building() flips it during prerender/fallback rendering).
const envState = vi.hoisted(() => {
	// The boot block (production path: !building && !dev) refuses a non-loopback HOST; this is what
	// scripts/start.mjs sets. Restored after the file.
	process.env.HOST ??= '127.0.0.1';
	return { building: false };
});
afterAll(() => {
	delete process.env.HOST;
});
vi.mock('$app/environment', () => ({
	dev: false,
	get building() {
		return envState.building;
	}
}));
vi.mock('$lib/server/db', () => ({
	db: () => ({ prepare: () => ({ get: () => ({}) }) }),
	closeDb: () => {},
	reconcileOrphanRuns: () => 0
}));
vi.mock('$lib/server/pairing', async (importOriginal) => ({
	...(await importOriginal<typeof import('$lib/server/pairing')>()), // keep the real constant-time tokenMatches
	getPairingToken: () => 'secret-token'
}));
vi.mock('$lib/server/run-support', () => ({ setRecapWriter: () => {}, setRunEventSink: () => {} }));
vi.mock('$lib/server/pirun', () => ({ stopAllPiRuns: () => 0, resumeInterruptedPiRuns: vi.fn() }));
// The processor and the recap writer are wired at boot; here they only need to exist.
vi.mock('$lib/server/processor', () => ({ startProcessor: () => {}, stopProcessor: () => {} }));
vi.mock('$lib/server/recap', () => ({ writeRecapForRun: async () => null }));
// The pi runtime is SDK glue with a half-second import; the hook only calls its teardown.
vi.mock('$lib/server/pi', () => ({
	disposeAllSessions: () => 0,
	// the session hand-off writer is wired against this export at boot (hooks.server.ts)
	forkItemSessionToProject: () => null
}));
vi.mock('$lib/server/env', () => ({
	env: {
		port: 47190,
		host: '127.0.0.1',
		home: 'E:/tmp',
		dbPath: 'E:/tmp/m.db',
		itemsDir: 'E:/tmp/items',
		appOrigin: 'https://app.monster.work',
		localUi: false
	}
}));

import { assertLoopbackBinding, handle } from './hooks.server';

const APP = 'https://app.monster.work';
const LOOPBACK = '127.0.0.1:47190';

type Input = Parameters<Handle>[0];
type Resolve = ReturnType<typeof vi.fn<() => Promise<Response>>>;

/** The hook's input, with the headers a browser would really send (a constructed Request has no Host — we set it). */
function input(headers: Record<string, string>, path = '/api/items', method = 'GET'): { i: Input; resolve: Resolve } {
	const resolve = vi.fn(async () => new Response('ok', { status: 200 }));
	const event = {
		request: new Request(`http://${LOOPBACK}${path}`, { method, headers }),
		url: new URL(`http://${LOOPBACK}${path}`)
	};
	return { i: { event: { ...event, resolve }, resolve } as unknown as Input, resolve };
}

describe('hooks.server.ts — the seam on the wire', () => {
	it('a request without Origin passes untouched, with the security headers and no CORS', async () => {
		const { i, resolve } = input({ host: LOOPBACK });
		const r = await handle(i);
		expect(r.status).toBe(200);
		expect(resolve).toHaveBeenCalledTimes(1);
		expect(r.headers.get('x-frame-options')).toBe('DENY');
		expect(r.headers.get('x-content-type-options')).toBe('nosniff');
		expect(r.headers.get('referrer-policy')).toBe('strict-origin-when-cross-origin');
		expect(r.headers.get('access-control-allow-origin')).toBeNull();
	});

	it('localhost is as loopback as 127.0.0.1', async () => {
		const { i } = input({ host: 'localhost:47190' });
		expect((await handle(i)).status).toBe(200);
	});

	it('the allowed origin with the token gets CORS + private-network headers on the real response', async () => {
		const { i } = input({ host: LOOPBACK, origin: APP, 'x-monster-token': 'secret-token' }, '/api/items', 'POST');
		const r = await handle(i);
		expect(r.status).toBe(200);
		expect(r.headers.get('access-control-allow-origin')).toBe(APP);
		expect(r.headers.get('access-control-allow-private-network')).toBe('true');
		expect(r.headers.get('vary')).toBe('Origin');
	});

	it('an OPTIONS preflight from the allowed origin is answered 204 without a token and without resolving', async () => {
		const { i, resolve } = input(
			{
				host: LOOPBACK,
				origin: APP,
				'access-control-request-method': 'POST',
				'access-control-request-headers': 'x-monster-token'
			},
			'/api/items',
			'OPTIONS'
		);
		const r = await handle(i);
		expect(r.status).toBe(204);
		expect(resolve).not.toHaveBeenCalled();
		expect(r.headers.get('access-control-allow-origin')).toBe(APP);
		expect(r.headers.get('access-control-allow-headers')).toBe('content-type, x-monster-token, x-monster-ui');
		expect(r.headers.get('access-control-allow-methods')).toBe('GET, POST, PUT, PATCH, DELETE, OPTIONS');
		// DELETE specifically: the hosted app's Unregister button depends on it (2026-12-10).
		const del = await handle(
			input(
				{
					host: LOOPBACK,
					origin: APP,
					'access-control-request-method': 'DELETE'
				},
				'/api/projects/5',
				'OPTIONS'
			).i
		);
		expect(del.status).toBe(204);
		expect(del.headers.get('access-control-allow-methods')).toContain('DELETE');
		expect(r.headers.get('access-control-allow-private-network')).toBe('true');
	});

	it('the allowed origin without a token gets a 401 it can READ (re-pair on any 401)', async () => {
		const { i, resolve } = input({ host: LOOPBACK, origin: APP });
		const r = await handle(i);
		expect(r.status).toBe(401);
		expect(resolve).not.toHaveBeenCalled();
		expect(await r.json()).toEqual({ error: 'pairing token missing or invalid' });
		expect(r.headers.get('access-control-allow-origin')).toBe(APP);
	});

	it('the allowed origin with a wrong token is still 401', async () => {
		const { i } = input({ host: LOOPBACK, origin: APP, 'x-monster-token': 'nope' });
		expect((await handle(i)).status).toBe(401);
	});

	it('a foreign origin gets a 403 with no CORS headers at all, even with the right token', async () => {
		const { i, resolve } = input({ host: LOOPBACK, origin: 'https://evil.example', 'x-monster-token': 'secret-token' });
		const r = await handle(i);
		expect(r.status).toBe(403);
		expect(resolve).not.toHaveBeenCalled();
		expect(r.headers.get('access-control-allow-origin')).toBeNull();
	});

	it('a foreign Host gets a 421 before anything else is even looked at', async () => {
		const { i, resolve } = input({ host: 'evil.example:47190', origin: APP, 'x-monster-token': 'secret-token' });
		const r = await handle(i);
		expect(r.status).toBe(421);
		expect(resolve).not.toHaveBeenCalled();
		expect(r.headers.get('access-control-allow-origin')).toBeNull();
	});

	it('a missing Host is a 421 too (HTTP/1.1 requires one)', async () => {
		const { i } = input({}, '/healthz');
		expect((await handle(i)).status).toBe(421);
	});

	it('a page on the API-only server redirects to the hosted app with path and query kept', async () => {
		const { i, resolve } = input({ host: LOOPBACK }, '/settings?tab=checks');
		const r = await handle(i);
		expect(r.status).toBe(302);
		expect(r.headers.get('location')).toBe('https://app.monster.work/settings?tab=checks');
		expect(resolve).not.toHaveBeenCalled();
	});

	it('a non-GET/HEAD hit on a page is a plain 404, never a redirect', async () => {
		const { i, resolve } = input({ host: LOOPBACK }, '/settings', 'POST');
		const r = await handle(i);
		expect(r.status).toBe(404);
		expect(resolve).not.toHaveBeenCalled();
	});

	it('stands down while building — kit renders the SPA fallback with a synthetic Host-less request', async () => {
		envState.building = true;
		try {
			// No Host, a foreign origin, no token: would be 421/403 at runtime.
			const { i } = input({ origin: 'https://sveltekit-prerender' }, '/[fallback]');
			const r = await handle(i);
			expect(r.status).toBe(200);
			expect(r.headers.get('x-frame-options')).toBe('DENY');
		} finally {
			envState.building = false;
		}
	});

	it("kit's own SSR fetch (isSubRequest) inherits the outer request's verdict — no Host, no Origin, yet served", async () => {
		const { i, resolve } = input({}, '/api/items');
		// Mark it the way kit does (state.depth > 0) — the outer request was already gated.
		Object.assign(i.event, { isSubRequest: true });
		const r = await handle(i);
		expect(r.status).toBe(200);
		expect(resolve).toHaveBeenCalledTimes(1);
	});

	it('the app’s own page: a same-origin POST carries an Origin and passes untouched, no token asked for', async () => {
		const { i, resolve } = input({ host: LOOPBACK, origin: `http://${LOOPBACK}` }, '/api/intake', 'POST');
		const r = await handle(i);
		expect(r.status).toBe(200);
		expect(resolve).toHaveBeenCalledTimes(1);
		expect(r.headers.get('access-control-allow-origin')).toBeNull();
	});

	it('the chat stream may present the pairing token as ?token= — the hosted SPA’s EventSource cannot set a header', async () => {
		const ok = input({ host: LOOPBACK, origin: APP }, '/api/items/abc/chat?token=secret-token');
		const r = await handle(ok.i);
		expect(r.status).toBe(200);
		expect(r.headers.get('access-control-allow-origin')).toBe(APP);
		const wrong = input({ host: LOOPBACK, origin: APP }, '/api/items/abc/chat?token=nope');
		expect((await handle(wrong.i)).status).toBe(401);
	});

	it('but no other route: the same token in a query string is ignored there', async () => {
		const { i, resolve } = input({ host: LOOPBACK, origin: APP }, '/api/items?token=secret-token');
		expect((await handle(i)).status).toBe(401);
		expect(resolve).not.toHaveBeenCalled();
	});

	describe('assertLoopbackBinding', () => {
		it('accepts the loopback spellings adapter-node may bind', () => {
			for (const host of ['127.0.0.1', 'localhost', '::1']) expect(() => assertLoopbackBinding(host)).not.toThrow();
		});
		it('refuses everything else — a bare `node build` must not slip onto the LAN', () => {
			for (const host of [undefined, '', '0.0.0.0', '::', '192.168.1.5']) {
				expect(() => assertLoopbackBinding(host), String(host)).toThrow(/not loopback/);
			}
		});
	});

	it('/healthz is public: any origin reads it, and its preflight is answered', async () => {
		const { i } = input({ host: LOOPBACK, origin: 'https://monster.work' }, '/healthz');
		const r = await handle(i);
		expect(r.status).toBe(200);
		expect(r.headers.get('access-control-allow-origin')).toBe('*');

		const { i: p, resolve: resolve_p } = input(
			{ host: LOOPBACK, origin: 'https://monster.work' },
			'/healthz',
			'OPTIONS'
		);
		const pr = await handle(p);
		expect(pr.status).toBe(204);
		expect(pr.headers.get('access-control-allow-origin')).toBe('*');
		expect(pr.headers.get('access-control-allow-private-network')).toBe('true');
		expect(resolve_p).not.toHaveBeenCalled();
	});
});
