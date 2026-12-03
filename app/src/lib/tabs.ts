import { DEFAULT_INBOX_TAB, INBOX_TABS, type InboxTab, type ItemTab, type TabCount } from '$lib/types';

// ——— Isomorphic Inbox tab membership — shared by the server board and the client ———
// No database imports: pure membership over the fields the board already computes (status,
// phase, urgent reasons, error reasons). The server's counts and the client's tab bar MUST
// agree — this module is the single source of that truth (ADR-0010).

export { INBOX_TABS, DEFAULT_INBOX_TAB };
export type { InboxTab, ItemTab };

export const TAB_LABEL: Record<InboxTab, string> = {
	urgent: 'Urgent',
	errors: 'Errors',
	feed: 'Feed',
	open: 'Open',
	'in-progress': 'In progress',
	'in-review': 'In review',
	done: 'Done',
	closed: 'Closed'
};

/** Statuses that sit in the Open tab: filed, being classified, waiting for a run. */
export const OPEN_TAB_STATUSES: ReadonlySet<string> = new Set(['captured', 'classifying', 'queued']);
export const FINISHED_STATUSES: ReadonlySet<string> = new Set(['done', 'dropped']);

/** The fields of a board row the membership needs. */
export interface TabFields {
	status: string;
	phase: string | null;
	urgent: readonly string[];
	errors: readonly string[];
}

/** The tabs an item belongs to, feed excepted. Urgent = needs your input; errors = went wrong. */
export function itemTabs(item: TabFields): ItemTab[] {
	const tabs: ItemTab[] = [];
	if (item.urgent.length > 0) tabs.push('urgent');
	// A failed item is an error even when the reason list is empty — the status alone says so.
	if (item.errors.length > 0 || item.status === 'failed') tabs.push('errors');
	if (OPEN_TAB_STATUSES.has(item.status)) tabs.push('open');
	if (item.phase === 'running') tabs.push('in-progress');
	if (item.phase === 'awaiting-approval') tabs.push('in-review');
	if (item.status === 'done') tabs.push('done');
	if (item.status === 'dropped') tabs.push('closed');
	return tabs;
}

export function inTab(item: TabFields, tab: ItemTab): boolean {
	return itemTabs(item).includes(tab);
}

/** A done item sorts by when it finished; everything else by when it was filed. */
export function recency(i: {
	status: string;
	createdAt: string;
	updatedAt: string;
	latestRun: { finishedAt: string | null } | null;
}): number {
	if (i.status === 'done') {
		const t = Date.parse(i.latestRun?.finishedAt ?? i.updatedAt);
		if (Number.isFinite(t)) return t;
	}
	return Date.parse(i.createdAt) || 0;
}

/**
 * The tab bar's counts over a board: total and unread per tab. The feed's total is the event
 * count (the server fills it in) and its unread is the items with unseen updates; both it and
 * `unreadInbox` (the nav badge) count every unread item that is not closed.
 */
export function tabCountsFromBoard(board: ReadonlyArray<TabFields & { unread: boolean }>): {
	tabs: Record<InboxTab, TabCount>;
	unreadInbox: number;
} {
	const tabs = {} as Record<InboxTab, TabCount>;
	// Closed items are never unread, whatever a stale row says.
	const isUnread = (i: { unread: boolean; status: string }) => i.unread && i.status !== 'dropped';
	for (const tab of INBOX_TABS) {
		if (tab === 'feed') continue;
		const items = board.filter((i) => inTab(i, tab));
		tabs[tab] = { total: items.length, unread: items.filter(isUnread).length };
	}
	const openUnread = board.filter(isUnread).length;
	tabs.feed = { total: 0, unread: openUnread };
	return { tabs, unreadInbox: openUnread };
}

/** `?tab=` → a tab, the default when absent; null for anything else (the route answers 400). */
export function parseTab(raw: string | null | undefined): InboxTab | null {
	if (raw === undefined || raw === null || raw === '') return DEFAULT_INBOX_TAB;
	return (INBOX_TABS as readonly string[]).includes(raw) ? (raw as InboxTab) : null;
}
