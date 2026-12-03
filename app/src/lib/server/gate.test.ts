import { describe, expect, it } from 'vitest';
import { gateRequest, isLoopbackHost, type GateInput } from '$lib/server/gate';

const APP = 'https://app.monster.work';

const base: GateInput = {
	method: 'POST',
	path: '/api/items',
	host: '127.0.0.1:5190',
	origin: null,
	token: null,
	appOrigin: APP,
	port: 5190,
	expectedToken: 'secret'
};

describe('gateRequest — the W3 decision table', () => {
	it("lets a request without Origin pass untouched (curl, a pi session, kit's own SSR fetch)", () => {
		expect(gateRequest(base)).toEqual({ kind: 'pass' });
	});

	it('accepts both loopback spellings of the Host, at the configured port only', () => {
		expect(isLoopbackHost('127.0.0.1:5190', 5190)).toBe(true);
		expect(isLoopbackHost('localhost:5190', 5190)).toBe(true);
		expect(isLoopbackHost('127.0.0.1:3000', 5190)).toBe(false);
		expect(isLoopbackHost('127.0.0.1', 5190)).toBe(false);
		expect(isLoopbackHost('', 5190)).toBe(false);
		expect(isLoopbackHost(null, 5190)).toBe(false);
	});

	it('421 for any other Host — checked before anything else, even with the right token', () => {
		for (const host of [
			'127.0.0.1:3000',
			'localhost:3000',
			'evil.example',
			'192.168.1.2:5190',
			'127.0.0.1:5190.evil.example',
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
