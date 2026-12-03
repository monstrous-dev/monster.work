import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseEnv } from '$lib/server/env';

describe('parseEnv', () => {
	const home = path.join(os.homedir(), '.monster.work');

	it('defaults: port 5190, loopback host, ~/.monster.work, no cross-origin access at all', () => {
		expect(parseEnv({})).toEqual({
			port: 5190,
			host: '127.0.0.1',
			home,
			dbPath: path.join(home, 'monster.db'),
			itemsDir: path.join(home, 'items'),
			appOrigin: null
		});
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
