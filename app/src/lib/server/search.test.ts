import { describe, expect, it } from 'vitest';
import { search } from './search';
import { createWorkItem } from './workitems';
import { freshDb } from './testing';

// ——— Search: one box, one query, over the fields a person actually searches ———

describe('search', () => {
	const SPEC = 'Fix the login button on Safari 17; it never submits.';

	it('needs two characters', () => {
		expect(search('', freshDb())).toEqual({ query: '', items: [], total: 0 });
		expect(search('a', freshDb())).toMatchObject({ items: [], total: 0 });
	});

	it('matches the title, the spec and a pasted publicId, case-insensitively', () => {
		const d = freshDb();
		const item = createWorkItem({ title: 'Login button', spec: SPEC }, d);
		createWorkItem({ title: 'Other', spec: 'Something else entirely, with no overlap at all.' }, d);
		expect(search('login', d).items.map((i) => i.publicId)).toEqual([item.publicId]);
		expect(search('SAFARI', d).items[0].publicId).toBe(item.publicId);
		expect(search(item.publicId.slice(0, 8).toUpperCase(), d).items[0].publicId).toBe(item.publicId);
		expect(search('nothing-here', d).total).toBe(0);
		expect(search('login', d).items[0]).toMatchObject({
			title: 'Login button',
			status: 'captured',
			subtitle: expect.stringContaining('captured')
		});
	});

	it('a LIKE wildcard is just a character', () => {
		const d = freshDb();
		createWorkItem({ title: 'Hundred% off', spec: 'A spec that is long enough for the intake contract.' }, d);
		expect(search('d%', d).total).toBe(1);
		expect(search('% o', d).total).toBe(1);
		expect(search('e_', d).total).toBe(0);
		expect(search('!!', d).total).toBe(0);
	});
});
