import { describe, expect, it } from 'vitest';
import { gateRequest, isApiPath, isLoopbackHost, tokenFromQuery, type GateInput } from '$lib/server/gate';

const APP = 'https://app.monster.work';

const base: GateInput = {
	method: 'POST',
	path: '/api/items',
	host: '127.0.0.1:47190',
	origin: null,
	token: null,
	appOrigin: APP,
	port: 47190,
	expectedToken: 'secret',
	localUi: false
};

describe('gateRequest — the W3 decision table', () => {
	it("lets a request without Origin pass untouched (curl, a pi session, kit's own SSR fetch)", () => {
		expect(gateRequest(base)).toEqual({ kind: 'pass' });
	});

	it('accepts both loopback spellings of the Host, at the configured port only', () => {
		expect(isLoopbackHost('127.0.0.1:47190', 47190)).toBe(true);
		expect(isLoopbackHost('localhost:47190', 47190)).toBe(true);
		expect(isLoopbackHost('127.0.0.1:3000', 47190)).toBe(false);
		expect(isLoopbackHost('127.0.0.1', 47190)).toBe(false);
		expect(isLoopbackHost('', 47190)).toBe(false);
		expect(isLoopbackHost(null, 47190)).toBe(false);
	});

	it('421 for any other Host — checked before anything else, even with the right token', () => {
		for (const host of [
			'127.0.0.1:3000',
			'localhost:3000',
			'evil.example',
			'192.168.1.2:47190',
			'127.0.0.1:47190.evil.example',
			'',
			null
		]) {
			expect(gateRequest({ ...base, host, origin: APP, token: 'secret' }), String(host)).toMatchObject({
				kind: 'reject',
				status: 421,
				readable: false
			});
		}
	});

	it('403 for an Origin that is not APP_ORIGIN — even with the right token, and unreadably', () => {
		expect(gateRequest({ ...base, origin: 'https://evil.example', token: 'secret' })).toEqual({
			kind: 'reject',
			status: 403,
			readable: false,
			error: 'origin not allowed'
		});
	});

	it('403 for every origin when APP_ORIGIN is unset (no cross-origin access at all)', () => {
		expect(gateRequest({ ...base, appOrigin: null, origin: APP, token: 'secret' })).toMatchObject({
			kind: 'reject',
			status: 403
		});
	});

	it('403 for Origin: null (sandboxed frames, file:// pages)', () => {
		expect(gateRequest({ ...base, origin: 'null', token: 'secret' })).toMatchObject({ kind: 'reject', status: 403 });
	});

	it('401 when the allowed origin sends no token — readable, so the SPA can re-pair', () => {
		expect(gateRequest({ ...base, origin: APP })).toEqual({
			kind: 'reject',
			status: 401,
			readable: true,
			error: 'pairing token missing or invalid'
		});
	});

	it('401 for a wrong or empty token', () => {
		expect(gateRequest({ ...base, origin: APP, token: 'nope' })).toMatchObject({ kind: 'reject', status: 401 });
		expect(gateRequest({ ...base, origin: APP, token: '' })).toMatchObject({ kind: 'reject', status: 401 });
	});

	it('401 when no token is stored yet — never a pass by accident', () => {
		expect(gateRequest({ ...base, origin: APP, token: null, expectedToken: null })).toMatchObject({
			kind: 'reject',
			status: 401
		});
		expect(gateRequest({ ...base, origin: APP, token: '', expectedToken: null })).toMatchObject({
			kind: 'reject',
			status: 401
		});
	});

	it('passes the allowed origin with the right token', () => {
		expect(gateRequest({ ...base, origin: APP, token: 'secret' })).toEqual({ kind: 'cors', origin: APP });
	});

	it('answers an OPTIONS preflight from the allowed origin without asking for a token', () => {
		expect(gateRequest({ ...base, method: 'OPTIONS', origin: APP, token: null })).toEqual({
			kind: 'preflight',
			origin: APP
		});
	});

	it('keeps /healthz public for any origin, token or not', () => {
		expect(gateRequest({ ...base, path: '/healthz', origin: 'https://doorway.example' })).toEqual({ kind: 'public' });
		expect(gateRequest({ ...base, path: '/healthz', method: 'OPTIONS', origin: 'https://doorway.example' })).toEqual({
			kind: 'public'
		});
	});

	it('still 421s /healthz behind a foreign Host', () => {
		expect(gateRequest({ ...base, path: '/healthz', host: 'evil.example' })).toMatchObject({
			kind: 'reject',
			status: 421
		});
	});
});

describe('same-origin requests — the app’s own page in a browser', () => {
	// A browser sends an Origin on a same-origin POST. Before this rule the local UI could not
	// submit anything while APP_ORIGIN was unset: every form answered 403.
	it('an Origin equal to the server’s own loopback origin passes untouched — no token asked for', () => {
		expect(gateRequest({ ...base, method: 'POST', origin: 'http://127.0.0.1:47190', token: null })).toEqual({
			kind: 'pass'
		});
		expect(gateRequest({ ...base, host: 'localhost:47190', origin: 'http://localhost:47190' })).toEqual({
			kind: 'pass'
		});
	});

	it('also when APP_ORIGIN names that very origin — a page is not a guest in its own house', () => {
		expect(gateRequest({ ...base, appOrigin: 'http://127.0.0.1:47190', origin: 'http://127.0.0.1:47190' })).toEqual({
			kind: 'pass'
		});
	});

	it('a lookalike is not same-origin: https, another port, a suffix, or the other loopback spelling', () => {
		const lookalikes = [
			'https://127.0.0.1:47190',
			'http://127.0.0.1:3000',
			'http://127.0.0.1:47190.evil.example',
			'http://localhost:47190'
		];
		for (const origin of lookalikes) {
			expect(gateRequest({ ...base, origin }), origin).toMatchObject({ kind: 'reject', status: 403, readable: false });
		}
	});
});

describe('tokenFromQuery — the one route that may carry the token in its URL', () => {
	const q = (s: string) => new URLSearchParams(s);

	it('is read on a GET of /api/items/<id>/chat and nowhere else', () => {
		expect(tokenFromQuery('GET', '/api/items/abc/chat', q('token=t1'))).toBe('t1');
		expect(tokenFromQuery('POST', '/api/items/abc/chat', q('token=t1'))).toBeNull();
		expect(tokenFromQuery('GET', '/api/items/abc/chat/stop', q('token=t1'))).toBeNull();
		expect(tokenFromQuery('GET', '/api/items/abc', q('token=t1'))).toBeNull();
		expect(tokenFromQuery('GET', '/api/items', q('token=t1'))).toBeNull();
		expect(tokenFromQuery('GET', '/api/items/abc/chat', q(''))).toBeNull();
	});

	it("also reads it on a direct session's chat stream (the workbench's EventSource)", () => {
		expect(tokenFromQuery('GET', '/api/direct/sessions/abc123/chat', q('token=t1'))).toBe('t1');
		expect(tokenFromQuery('GET', '/api/direct/sessions/abc123/chat/stop', q('token=t1'))).toBeNull();
		expect(tokenFromQuery('GET', '/api/direct/sessions/not-a-key/chat', q('token=t1'))).toBeNull();
	});
});
describe('no local UI — pages redirect, the API answers (2026-12-08)', () => {
	it('isApiPath: exactly the API and liveness paths', () => {
		expect(isApiPath('/healthz')).toBe(true);
		expect(isApiPath('/api')).toBe(true);
		expect(isApiPath('/api/items')).toBe(true);
		expect(isApiPath('/')).toBe(false);
		expect(isApiPath('/settings')).toBe(false);
		expect(isApiPath('/_app/immutable/x.js')).toBe(false);
		expect(isApiPath('/apix')).toBe(false);
	});

	it('a page on the built server answers no-ui; in dev and e2e (localUi) it passes as before', () => {
		expect(gateRequest({ ...base, path: '/settings' })).toEqual({ kind: 'no-ui' });
		expect(gateRequest({ ...base, path: '/settings', localUi: true })).toEqual({ kind: 'pass' });
	});

	it('a page behind a non-loopback Host still 421s — the Host rule comes first', () => {
		expect(
			gateRequest({ ...base, path: '/settings', host: 'evil.example', origin: APP, token: 'secret' })
		).toMatchObject({
			kind: 'reject',
			status: 421
		});
	});
});
