import { describe, expect, it } from 'vitest';
import { clip, listEventsForItem, recordEvent } from './events';
import { createWorkItem, getWorkItemByPublicId, markRead } from './workitems';
import { freshDb } from './testing';

// ——— Updates: milestones only, never longer than 200 characters, and they re-flag the item ———

describe('clip', () => {
	it('cuts to 200 characters, the last one an ellipsis', () => {
		expect(clip('x'.repeat(500))).toHaveLength(200);
		expect(clip('x'.repeat(500)).endsWith('…')).toBe(true);
		expect(clip('short')).toBe('short');
		expect(clip('x'.repeat(200))).toHaveLength(200);
	});
});

describe('recordEvent', () => {
	it('writes the row, truncates the text, and makes its item unread again', () => {
		const d = freshDb();
		const item = createWorkItem({ title: 'Events', spec: 'A spec that is long enough for the intake contract.' }, d);
		markRead(item.publicId, d);
		const ev = recordEvent(item.id, 'passed', `run #1 passed — ${'y'.repeat(300)}`, {
			database: d,
			now: () => '2026-01-01T00:00:00.000Z'
		});
		expect(ev).toMatchObject({ workItemId: item.id, kind: 'passed', createdAt: '2026-01-01T00:00:00.000Z' });
		expect(ev.text).toHaveLength(200);
		expect(getWorkItemByPublicId(item.publicId, d)?.readAt).toBeNull();
	});

	it('refuses a kind outside the list through the CHECK constraint', () => {
		const d = freshDb();
		const item = createWorkItem({ title: 'Events', spec: 'A spec that is long enough for the intake contract.' }, d);
		expect(() => recordEvent(item.id, 'captured' as never, 'plumbing', { database: d })).toThrow(/CHECK/);
	});

	it('lists an item’s updates newest first', () => {
		const d = freshDb();
		const item = createWorkItem({ title: 'Events', spec: 'A spec that is long enough for the intake contract.' }, d);
		recordEvent(item.id, 'passed', 'one', { database: d });
		recordEvent(item.id, 'failed', 'two', { database: d });
		expect(listEventsForItem(item.id, d).map((e) => e.text)).toEqual(['two', 'one']);
	});
});
