import { test, expect } from '@playwright/test';

// The W3 seam (ADR-0017) as the built server actually serves it. The gate's pure rules
// are unit-tested in gate.test.ts — these prove the wiring: which verdict each real
// request shape gets. HOSTED is the APP_ORIGIN the test server was booted with.
const HOSTED = 'http://127.0.0.1:47291';

test('healthz is public liveness', async ({ request }) => {
	const r = await request.get('/healthz');
	expect(r.status()).toBe(200);
	const body = await r.json();
	expect(body.service).toBe('monster.work');
});

test('loopback request without Origin passes the gate (curl/launcher traffic)', async ({ request }) => {
	const r = await request.get('/api/items');
	expect(r.status()).toBe(200);
});

test('allowed cross-origin without a token → 401, readable by the SPA so it can re-pair', async ({ request }) => {
	const r = await request.get('/api/items', { headers: { origin: HOSTED } });
	expect(r.status()).toBe(401);
});

test('foreign origin → 403, fail closed', async ({ request }) => {
	const r = await request.get('/api/items', { headers: { origin: 'https://evil.example' } });
	expect(r.status()).toBe(403);
});

test('the pairing token unlocks the allowed origin end to end', async ({ request }) => {
	// Loopback tooling reads the token from settings (no Origin → passes).
	const settings = await request.get('/api/settings');
	expect(settings.status()).toBe(200);
	const { token } = await settings.json();
	expect(token).toBeTruthy();

	const ok = await request.get('/api/items', {
		headers: { origin: HOSTED, 'x-monster-token': token }
	});
	expect(ok.status()).toBe(200);

	const bad = await request.get('/api/items', {
		headers: { origin: HOSTED, 'x-monster-token': 'wrong-token' }
	});
	expect(bad.status()).toBe(401);
});
