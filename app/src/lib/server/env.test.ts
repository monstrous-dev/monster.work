import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { env, parseEnv } from '$lib/server/env';

describe('env (the module singleton)', () => {
	it("under vitest points at the private temp home, never the operator's real ~/.monster.work", () => {
		// Pins the vitest.setup.ts import-order fix (2026-12-03): a static import of $lib/server/db
		// there froze this singleton to the real ledger before MONSTER_WORK_HOME was set, and every
		// test that reached db() wrote junk rows the always-on processor then auto-ran.
		expect(process.env.MONSTER_WORK_HOME).toBeTruthy();
		expect(env.home).toBe(process.env.MONSTER_WORK_HOME);
		expect(env.home.startsWith(os.tmpdir())).toBe(true);
		expect(env.home).not.toBe(path.join(os.homedir(), '.monster.work'));
	});
});

describe('parseEnv', () => {
	const home = path.join(os.homedir(), '.monster.work');

	it('defaults: port 47190, loopback host, ~/.monster.work, no cross-origin access at all, API-only', () => {
		expect(parseEnv({})).toEqual({
			port: 47190,
			host: '127.0.0.1',
			home,
			dbPath: path.join(home, 'monster.db'),
			itemsDir: path.join(home, 'items'),
			appOrigin: null,
			noProcessor: false,
			fakeChat: null,
			localUi: false,
			noDemo: false
		});
	});

	it('MONSTER_LOCAL_UI serves pages — 1/true only (e2e); a real run is API-only', () => {
		expect(parseEnv({ MONSTER_LOCAL_UI: '1' }).localUi).toBe(true);
		expect(parseEnv({ MONSTER_LOCAL_UI: 'true' }).localUi).toBe(true);
		expect(parseEnv({ MONSTER_LOCAL_UI: '0' }).localUi).toBe(false);
		expect(() => parseEnv({ MONSTER_LOCAL_UI: 'yes' })).toThrow();
	});

	it('MONSTER_NO_PROCESSOR keeps the background processor off — 1/true only', () => {
		expect(parseEnv({ MONSTER_NO_PROCESSOR: '1' }).noProcessor).toBe(true);
		expect(parseEnv({ MONSTER_NO_PROCESSOR: 'true' }).noProcessor).toBe(true);
		expect(parseEnv({ MONSTER_NO_PROCESSOR: '0' }).noProcessor).toBe(false);
		expect(() => parseEnv({ MONSTER_NO_PROCESSOR: 'yes' })).toThrow();
	});

	it('honours MONSTER_WORK_HOME and coerces PORT to a number', () => {
		const e = parseEnv({ MONSTER_WORK_HOME: 'E:/tmp/mw', PORT: '5191', HOST: 'localhost' });
		expect(e.home).toBe('E:/tmp/mw');
		expect(e.dbPath).toBe(path.join('E:/tmp/mw', 'monster.db'));
		expect(e.port).toBe(5191);
		expect(e.host).toBe('localhost');
	});

	it('treats empty strings as unset (a copied .env with `PORT=`)', () => {
		expect(parseEnv({ PORT: '', APP_ORIGIN: '' })).toEqual(parseEnv({}));
	});

	it('accepts an https APP_ORIGIN and strips its trailing slash', () => {
		expect(parseEnv({ APP_ORIGIN: 'https://app.monster.work/' }).appOrigin).toBe('https://app.monster.work');
	});

	it('accepts a loopback http origin — local testing of the hosted SPA build', () => {
		expect(parseEnv({ APP_ORIGIN: 'http://127.0.0.1:4173' }).appOrigin).toBe('http://127.0.0.1:4173');
		expect(parseEnv({ APP_ORIGIN: 'http://localhost:4173' }).appOrigin).toBe('http://localhost:4173');
	});

	it('rejects a plain-http APP_ORIGIN, an origin with a path, and a malformed PORT instead of booting on a guess', () => {
		expect(() => parseEnv({ APP_ORIGIN: 'http://evil.example' })).toThrow();
		expect(() => parseEnv({ APP_ORIGIN: 'https://app.monster.work/some/path' })).toThrow();
		expect(() => parseEnv({ APP_ORIGIN: 'not a url' })).toThrow();
		expect(() => parseEnv({ PORT: 'abc' })).toThrow();
		expect(() => parseEnv({ PORT: '70000' })).toThrow();
	});
});
