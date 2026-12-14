import type { DatabaseSync, SQLOutputValue } from 'node:sqlite';
import { db } from '$lib/server/db';
import { enrichBoard, markRead, readItems } from '$lib/server/workitems';
import { registeredScopeSQL } from '$lib/server/projects';
import { INBOX_TABS, inTab, parseTab, recency, tabCountsFromBoard } from '$lib/tabs';
import type { BoardItem, FeedEntry, InboxCounts, InboxTab, ItemTab } from '$lib/types';

// ——— The Inbox (ADR-0010): the tab query service over the ledger ———
// Pure reads: nothing here writes a run, an item or an event. One pass builds the "board" —
// every non-deleted item with its latest run, its read state and its urgency — and every tab is
// a filtered, ordered view of it, so tabs and counts can never disagree.
//   • open = captured | classifying | queued
//   • in progress = running; in review = parked at a gate (status review)
//   • done = most recently finished first; closed = dropped
//   • urgent = the computed set (it overlaps the other tabs); errors = failed or refused
//   • feed = item_events, newest first, with the item's title and publicId
// `?project=` scopes everything (items, tabs, counts, feed) to one exact target path.

export { INBOX_TABS, parseTab };
export type { InboxTab, ItemTab };

/** The whole board fits in memory: one query, every tab a filter. */
export const BOARD_LIMIT = 500;
export const FEED_LIMIT = 200;

export interface InboxOptions {
	database?: DatabaseSync;
	/** Scope everything to one target project's exact path. */
	project?: string | null;
}

export type InboxQuery =
	{ ok: true; tab: InboxTab; project: string | null; since: number | null } | { ok: false; error: string };

/** Validate `?tab=&project=&since=` — here, so /api/inbox only maps the outcome onto HTTP. */
export function inboxQuery(q: { tab?: string | null; project?: string | null; since?: string | null }): InboxQuery {
	const tab = parseTab(q.tab);
	if (!tab) return { ok: false, error: `unknown tab '${q.tab}' — one of ${INBOX_TABS.join(', ')}` };
	const project = q.project?.trim() || null;
	if (q.since === undefined || q.since === null || q.since === '') return { ok: true, tab, project, since: null };
	const since = Number(q.since);
	if (!Number.isInteger(since) || since < 0) {
		return { ok: false, error: 'since must be the last event id you hold (a non-negative integer)' };
	}
	return { ok: true, tab, project, since };
}

/** Every non-deleted item as the Inbox sees it, newest first (createdAt, then id). */
export function readBoard(opts: InboxOptions = {}): BoardItem[] {
	// Enrich over the whole board first (dependencies may cross projects), then narrow.
	const board = enrichBoard(readItems(opts.database ?? db(), BOARD_LIMIT));
	return opts.project ? board.filter((i) => i.targetProject === opts.project) : board;
}

/** One item tab of the Inbox. */
export function listTab(tab: ItemTab, opts: InboxOptions = {}): BoardItem[] {
	const out = readBoard(opts).filter((i) => inTab(i, tab));
	if (tab === 'done') out.sort((a, b) => recency(b) - recency(a));
	return out;
}

/**
 * The feed: Updates newest first, each with its item's title and publicId. `since` = the last
 * event id the client holds → only newer ids (ids are monotonic; timestamps are not). `unread`
 * is the item's own read state — the row keeps its dot.
 */
export function listFeed(opts: InboxOptions & { since?: number | null; limit?: number } = {}): FeedEntry[] {
	const database = opts.database ?? db();
	const limit = opts.limit ?? FEED_LIMIT;
	const since = opts.since === undefined || opts.since === null ? 0 : Math.max(0, Math.trunc(opts.since));
	return database
		.prepare(
			`SELECT e.*, w.publicId, w.title, w.status, w.targetProject, (w.readAt IS NULL AND w.status != 'dropped') AS unread
			 FROM item_events e JOIN work_items w ON w.id = e.workItemId
			 WHERE e.id > ?${opts.project ? ' AND w.targetProject = ?' : ''} AND w.deletedAt IS NULL AND ${registeredScopeSQL('w')}
			 ORDER BY e.id DESC LIMIT ?`
		)
		.all(...(opts.project ? [since, opts.project, limit] : [since, limit]))
		.map((r) => {
			const row = r as Record<string, SQLOutputValue>;
			return {
				id: Number(row.id),
				workItemId: Number(row.workItemId),
				kind: String(row.kind) as FeedEntry['kind'],
				text: String(row.text),
				createdAt: String(row.createdAt),
				publicId: String(row.publicId),
				title: String(row.title),
				status: String(row.status) as FeedEntry['status'],
				targetProject: row.targetProject === null || row.targetProject === undefined ? null : String(row.targetProject),
				unread: Number(row.unread) === 1
			};
		});
}

/** The tab bar: total and unread per tab (the feed's unread = items with updates not yet seen), plus the nav badge. */
export function counts(opts: InboxOptions = {}): InboxCounts {
	const database = opts.database ?? db();
	const { tabs, unreadInbox } = tabCountsFromBoard(readBoard(opts));
	const row = database
		.prepare(
			`SELECT COUNT(*) AS n FROM item_events e JOIN work_items w ON w.id = e.workItemId
			 WHERE w.deletedAt IS NULL AND ${registeredScopeSQL('w')}${opts.project ? ' AND w.targetProject = ?' : ''}`
		)
		.get(...(opts.project ? [opts.project] : [])) as Record<string, SQLOutputValue> | undefined;
	tabs.feed.total = Number(row?.n ?? 0);
	return { tabs, unreadInbox };
}

/** The distinct target projects over live items, most used first — the project filter's options. */
export function listProjects(database: DatabaseSync = db()): Array<{ project: string; items: number }> {
	return database
		.prepare(
			`SELECT p.path AS project, COUNT(w.id) AS items FROM projects p
			 LEFT JOIN work_items w ON REPLACE(w.targetProject, CHAR(92), '/') COLLATE NOCASE = p.path AND w.deletedAt IS NULL
			 WHERE p.unregisteredAt IS NULL
			 GROUP BY p.path ORDER BY items DESC, project ASC`
		)
		.all()
		.map((r) => {
			const row = r as Record<string, SQLOutputValue>;
			return { project: String(row.project), items: Number(row.items) };
		});
}

/** Mark an item read — the work page load calls this. Only ever sets: an item already read keeps its readAt. */
export function markItemRead(publicId: string, database: DatabaseSync = db()): void {
	markRead(publicId, database);
}
