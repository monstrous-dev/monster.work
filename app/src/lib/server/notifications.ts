import type { DatabaseSync, SQLOutputValue } from 'node:sqlite';
import { db } from '$lib/server/db';
import type { AppNotification, NotificationKind } from '$lib/types';

// ——— Sidebar notifications (2026-12-15) ———
// Background SFE scans finish without anyone watching; each completion leaves a row here, which
// the rail's notification tray polls and shows ("SFE map updated — <project>"). Rows survive a
// reload; the newest N are kept.

const MAX_KEPT = 80;

type Row = Record<string, SQLOutputValue>;

const text = (v: SQLOutputValue | undefined): string => String(v ?? '');
const nullable = (v: SQLOutputValue | undefined): string | null => (v === null || v === undefined ? null : String(v));
const num = (v: SQLOutputValue | undefined): number => Number(v);

function toNotification(r: Row): AppNotification {
	return {
		id: num(r.id),
		kind: text(r.kind) as NotificationKind,
		title: text(r.title),
		body: text(r.body),
		projectPath: nullable(r.projectPath),
		createdAt: text(r.createdAt),
		read: r.readAt !== null && r.readAt !== undefined
	};
}

/** Record a notification. Returns the stored row (id assigned). */
export function notify(
	input: { kind: NotificationKind; title: string; body: string; projectPath?: string | null },
	database: DatabaseSync = db()
): AppNotification {
	const createdAt = new Date().toISOString();
	const r = database
		.prepare(`INSERT INTO notifications (kind, title, body, projectPath, createdAt) VALUES (?, ?, ?, ?, ?)`)
		.run(input.kind, input.title.slice(0, 200), input.body.slice(0, 500), input.projectPath ?? null, createdAt);
	try {
		// Keep the tray bounded: drop the oldest beyond MAX_KEPT.
		database
			.prepare(`DELETE FROM notifications WHERE id NOT IN (SELECT id FROM notifications ORDER BY id DESC LIMIT ?)`)
			.run(MAX_KEPT);
	} catch {
		/* pruning is best-effort */
	}
	const row = database.prepare('SELECT * FROM notifications WHERE id = ?').get(Number(r.lastInsertRowid));
	if (!row) throw new Error(`notification #${Number(r.lastInsertRowid)} vanished right after insert`);
	return toNotification(row as Row);
}

/** The newest notifications first, with the unread count across the whole tray. */
export function listNotifications(
	database: DatabaseSync = db(),
	limit = 30
): { notifications: AppNotification[]; unread: number } {
	const rows = database
		.prepare('SELECT * FROM notifications ORDER BY id DESC LIMIT ?')
		.all(Math.max(1, Math.min(MAX_KEPT, Math.round(limit)))) as Row[];
	const unreadRow = database.prepare('SELECT COUNT(*) AS n FROM notifications WHERE readAt IS NULL').get() as
		Row | undefined;
	return { notifications: rows.map(toNotification), unread: num(unreadRow?.n) };
}

/** Mark one notification read, or every unread notification. Returns the updated tray state. */
export function markNotificationsRead(
	input: { id?: number | null; all?: boolean | null },
	database: DatabaseSync = db()
): { notifications: AppNotification[]; unread: number } {
	const now = new Date().toISOString();
	if (input.all) {
		database.prepare('UPDATE notifications SET readAt = COALESCE(readAt, ?) WHERE readAt IS NULL').run(now);
	} else if (typeof input.id === 'number' && Number.isInteger(input.id)) {
		database.prepare('UPDATE notifications SET readAt = COALESCE(readAt, ?) WHERE id = ?').run(now, input.id);
	}
	return listNotifications(database);
}
