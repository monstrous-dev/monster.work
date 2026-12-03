import type { DatabaseSync, SQLOutputValue } from 'node:sqlite';
import { db } from '$lib/server/db';
import { ITEM_EVENT_TEXT_MAX, type ItemEvent, type ItemEventKind } from '$lib/types';

// ——— Updates (ADR-0010 + ADR-0012): the feed carries milestones only ———
// An Update is one item_events row of at most ITEM_EVENT_TEXT_MAX characters, truncated HERE at
// write. It is written when work passes, fails or reaches a gate — the run's verdict, the
// delivery gate — and for operator notes; never for capture, classification, queueing or run
// starts. Pure module: the database is injectable, like everywhere else.

type Row = Record<string, SQLOutputValue>;

export interface RecordEventOptions {
	database?: DatabaseSync;
	/** Injected for tests. Defaults to the wall clock. */
	now?: () => string;
}

/** Cut a text to `max` characters, the last one an ellipsis when something was cut. */
export function clip(text: string, max = ITEM_EVENT_TEXT_MAX): string {
	return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

function toEvent(r: Row): ItemEvent {
	return {
		id: Number(r.id),
		workItemId: Number(r.workItemId),
		kind: String(r.kind) as ItemEventKind,
		text: String(r.text),
		createdAt: String(r.createdAt)
	};
}

/**
 * Write one Update and make its item unread again (mailbox semantics — new mail re-flags the
 * thread). Joins the caller's transaction when there is one; never throws for a well-typed call.
 */
export function recordEvent(
	workItemId: number,
	kind: ItemEventKind,
	text: string,
	opts: RecordEventOptions = {}
): ItemEvent {
	const database = opts.database ?? db();
	const now = (opts.now ?? (() => new Date().toISOString()))();
	const r = database
		.prepare('INSERT INTO item_events (workItemId, kind, text, createdAt) VALUES (?, ?, ?, ?)')
		.run(workItemId, kind, clip(text), now);
	database.prepare('UPDATE work_items SET readAt = NULL WHERE id = ?').run(workItemId);
	const row = database.prepare('SELECT * FROM item_events WHERE id = ?').get(Number(r.lastInsertRowid));
	if (!row) throw new Error(`item event #${Number(r.lastInsertRowid)} vanished right after insert`);
	return toEvent(row);
}

/** The item's own Updates, newest first. */
export function listEventsForItem(workItemId: number, database: DatabaseSync = db(), limit = 100): ItemEvent[] {
	return database
		.prepare('SELECT * FROM item_events WHERE workItemId = ? ORDER BY id DESC LIMIT ?')
		.all(workItemId, limit)
		.map(toEvent);
}
