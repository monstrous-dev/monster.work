import { describe, expect, it } from 'vitest';
import { tokenLines } from '../../../scripts/token.mjs';

describe('tokenLines — what npm run token prints', () => {
	it('a handoff prints the token and the one-click pairing link', () => {
		const lines = tokenLines({ appOrigin: 'https://app.monster.work', token: 't0k3n' }, 'http://127.0.0.1:47190');
		expect(lines).toEqual(['Pairing token: t0k3n', 'One-click pairing link: https://app.monster.work/#token=t0k3n']);
	});

	it('no handoff tells the person to start the server and set APP_ORIGIN', () => {
		const lines = tokenLines(null, 'http://127.0.0.1:47190');
		expect(lines).toHaveLength(2);
		expect(lines[0]).toContain('http://127.0.0.1:47190');
		expect(lines[1]).toContain('npm start');
		expect(lines[1]).toContain('APP_ORIGIN=https://app.monster.work');
	});
});
