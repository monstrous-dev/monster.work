import { describe, expect, it } from 'vitest';
import { normalizeBoard, openCount, railRows, ZERO_COUNTS } from '$lib/client/board';

// The hosted SPA once printed "Open NaN" (a failed /api/board answer summed into undefined).
// From here every board figure is a number, whatever arrived.

describe('normalizeBoard — every count is a number', () => {
	it('a partial counts object: the missing statuses read 0 and the total is the sum of the rest', () => {
		const c = normalizeBoard({ captured: 2, queued: 1, unread: 3 });
		expect(c).toEqual({ ...ZERO_COUNTS, captured: 2, queued: 1, total: 3, unread: 3 });
		expect(openCount(c)).toBe(3);
	});

	it('nothing usable — null, an error body, a string — is the zero board, never NaN', () => {
		for (const raw of [null, undefined, {}, { error: 'pairing token missing or invalid' }, 'nope', { captured: 'x' }]) {
			const c = normalizeBoard(raw);
			expect(Object.values(c).every((v) => typeof v === 'number' && Number.isFinite(v)), JSON.stringify(raw)).toBe(true);
			expect(openCount(c)).toBe(0);
			expect(c.total).toBe(0);
		}
	});

	it('a non-numeric or non-finite field reads 0; a total the server did not send is the statuses\' sum', () => {
		expect(normalizeBoard({ running: Number.NaN, failed: 2, done: 1 }).running).toBe(0);
		expect(normalizeBoard({ failed: 2, done: 1 }).total).toBe(3);
		expect(normalizeBoard({ failed: 2, done: 1, total: 7 }).total).toBe(7);
	});

	it('the rail rows are numbers on the zero board and on a partial one', () => {
		expect(railRows(normalizeBoard(null)).map((r) => r.value)).toEqual([0, 0, 0, 0, 0, 0]);
		const rows = railRows(normalizeBoard({ classifying: 1, failed: 3, dropped: 11, unread: 1 }));
		expect(rows.find((r) => r.tab === 'open')?.value).toBe(1);
		expect(rows.find((r) => r.tab === 'errors')?.value).toBe(3);
		expect(rows.find((r) => r.tab === 'closed')?.value).toBe(11);
		expect(rows.every((r) => Number.isFinite(r.value))).toBe(true);
	});
});
