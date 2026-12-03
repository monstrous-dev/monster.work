import { describe, expect, it } from 'vitest';
import {
	DEFAULT_INBOX_TAB,
	INBOX_TABS,
	inTab,
	itemTabs,
	parseTab,
	recency,
	TAB_LABEL,
	tabCountsFromBoard
} from '$lib/tabs';

// ——— Tab membership and counts: pure, isomorphic — the server's tabs and the client's must agree ———

const row = (
	status: string,
	over: Partial<{ phase: string | null; urgent: string[]; errors: string[]; unread: boolean }> = {}
) => ({
	status,
	phase: null,
	urgent: [],
	errors: [],
	unread: false,
	...over
});

describe('itemTabs', () => {
	it('names the eight tabs in order, urgent first', () => {
		expect(INBOX_TABS).toEqual(['urgent', 'errors', 'feed', 'open', 'in-progress', 'in-review', 'done', 'closed']);
		expect(DEFAULT_INBOX_TAB).toBe('urgent');
		for (const t of INBOX_TABS) expect(TAB_LABEL[t]).toBeTruthy();
	});

	it('open is captured, classifying and queued; in progress is a live run; in review is a parked gate', () => {
		expect(itemTabs(row('captured'))).toEqual(['open']);
		expect(itemTabs(row('classifying'))).toEqual(['open']);
		expect(itemTabs(row('queued'))).toEqual(['open']);
		expect(itemTabs(row('running', { phase: 'running' }))).toEqual(['in-progress']);
		expect(itemTabs(row('review', { phase: 'awaiting-approval', urgent: ['awaiting-approval'] }))).toEqual([
			'urgent',
			'in-review'
		]);
		expect(itemTabs(row('done'))).toEqual(['done']);
		expect(itemTabs(row('dropped'))).toEqual(['closed']);
	});

	it('urgent and errors overlap the other tabs; a failed run is an error, not urgent', () => {
		expect(itemTabs(row('queued', { urgent: ['blocked'] }))).toEqual(['urgent', 'open']);
		expect(itemTabs(row('failed'))).toEqual(['errors']);
		expect(itemTabs(row('queued', { errors: ['run-refused'] }))).toEqual(['errors', 'open']);
		expect(inTab(row('failed'), 'urgent')).toBe(false);
	});

	it('a run that is parked at a gate is no longer in progress', () => {
		expect(inTab(row('running', { phase: 'awaiting-approval' }), 'in-progress')).toBe(false);
		expect(inTab(row('review', { phase: 'awaiting-approval' }), 'in-progress')).toBe(false);
	});
});

describe('tabCountsFromBoard — the tab bar and the nav badge', () => {
	const board = [
		row('captured', { unread: true }),
		row('review', { phase: 'awaiting-approval', urgent: ['awaiting-approval'], unread: true }),
		row('failed'),
		row('done'),
		row('dropped', { unread: true }) // closed items are never unread — the board already says so; the badge must too
	];

	it('counts total and unread per tab', () => {
		const { tabs } = tabCountsFromBoard(board);
		expect(tabs.urgent).toEqual({ total: 1, unread: 1 });
		expect(tabs.open).toEqual({ total: 1, unread: 1 });
		expect(tabs['in-review']).toEqual({ total: 1, unread: 1 });
		expect(tabs.errors).toEqual({ total: 1, unread: 0 });
		expect(tabs.done).toEqual({ total: 1, unread: 0 });
		expect(tabs.closed).toEqual({ total: 1, unread: 0 });
	});

	it('the nav badge is every unread item that is not closed', () => {
		expect(tabCountsFromBoard(board).unreadInbox).toBe(2);
		expect(tabCountsFromBoard([row('captured', { unread: true })]).unreadInbox).toBe(1);
		expect(tabCountsFromBoard([]).unreadInbox).toBe(0);
	});

	it("the feed's unread is the items with unseen updates; its total is the server's to fill", () => {
		const { tabs } = tabCountsFromBoard(board);
		expect(tabs.feed.unread).toBe(2);
		expect(tabs.feed.total).toBe(0);
	});
});

describe('parseTab', () => {
	it('the default when absent or blank; null for anything that is not a tab', () => {
		expect(parseTab(undefined)).toBe('urgent');
		expect(parseTab(null)).toBe('urgent');
		expect(parseTab('')).toBe('urgent');
		expect(parseTab('in-review')).toBe('in-review');
		expect(parseTab('intake')).toBeNull();
		expect(parseTab('URGENT')).toBeNull();
	});
});

describe('recency', () => {
	it('a done item sorts by when its run finished, everything else by when it was filed', () => {
		const item = {
			createdAt: '2026-01-01T00:00:00.000Z',
			updatedAt: '2026-01-02T00:00:00.000Z',
			latestRun: { finishedAt: '2026-03-01T00:00:00.000Z' }
		};
		expect(recency({ ...item, status: 'done' })).toBe(Date.parse('2026-03-01T00:00:00.000Z'));
		expect(recency({ ...item, status: 'failed' })).toBe(Date.parse('2026-01-01T00:00:00.000Z'));
	});
});
