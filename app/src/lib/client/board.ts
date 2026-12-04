import type { BoardCounts, InboxTab } from '$lib/types';

// ——— The board's counts, never NaN ———
// The rail's mini-table (Open / Running / In review / Errors / Done / Closed) is a sum over the
// status counts. A partial or failed answer once printed "Open NaN" on the hosted SPA (gauntlet
// r2, J5). Every count is a number from here on: anything missing reads 0, and the total is the
// sum of the statuses when the server did not send one.

export const ZERO_COUNTS: Readonly<BoardCounts> = Object.freeze({
	captured: 0,
	classifying: 0,
	queued: 0,
	running: 0,
	review: 0,
	done: 0,
	failed: 0,
	dropped: 0,
	total: 0,
	unread: 0
});

const STATUSES = ['captured', 'classifying', 'queued', 'running', 'review', 'done', 'failed', 'dropped'] as const;

/** A whole BoardCounts from whatever arrived: a partial object, an error body, null — every missing or non-numeric field is 0. */
export function normalizeBoard(raw: unknown): BoardCounts {
	const src = (raw && typeof raw === 'object' ? raw : {}) as Partial<Record<keyof BoardCounts, unknown>>;
	const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
	const out: BoardCounts = { ...ZERO_COUNTS };
	for (const key of Object.keys(ZERO_COUNTS) as (keyof BoardCounts)[]) out[key] = num(src[key]);
	const sum = STATUSES.reduce((n, s) => n + out[s], 0);
	// the server's total when it is a number that makes sense; otherwise the statuses' own sum
	out.total = out.total > 0 ? out.total : sum;
	out.unread = Math.max(0, out.unread);
	return out;
}

/** Open = filed, being classified, or waiting for a run slot. */
export function openCount(c: BoardCounts): number {
	return c.captured + c.classifying + c.queued;
}

export interface RailRow {
	tab: InboxTab;
	label: string;
	value: number;
}

/** The rail's rows, in order — each a number, whatever the board said. */
export function railRows(c: BoardCounts): RailRow[] {
	return [
		{ tab: 'open', label: 'Open', value: openCount(c) },
		{ tab: 'in-progress', label: 'Running', value: c.running },
		{ tab: 'in-review', label: 'In review', value: c.review },
		{ tab: 'errors', label: 'Errors', value: c.failed },
		{ tab: 'done', label: 'Done', value: c.done },
		{ tab: 'closed', label: 'Closed', value: c.dropped }
	];
}
