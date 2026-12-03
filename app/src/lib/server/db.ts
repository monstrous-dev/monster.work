import fs from 'node:fs';
import { DatabaseSync, type SQLOutputValue } from 'node:sqlite';
import { env } from '$lib/server/env';
import { STATUSES } from '$lib/types';

// Node's built-in synchronous SQLite (node:sqlite, Node >= 22) — no native addon, no extra
// dependency. Single-operator local app, so the synchronous API is exactly right here.

export const SCHEMA_VERSION = 3;

const statusList = STATUSES.map((s) => `'${s}'`).join(', ');

// One migration per step. Run the steps above the stored PRAGMA user_version, in order, inside a
// transaction, then bump the version. Never edit a shipped step — append a new one.
const MIGRATIONS: ReadonlyArray<{ version: number; sql: string }> = [
	{
		version: 1,
		sql: `
			CREATE TABLE settings (
				key TEXT PRIMARY KEY,
				value TEXT NOT NULL
			);
			CREATE TABLE work_items (
				id INTEGER PRIMARY KEY,
				publicId TEXT NOT NULL UNIQUE,
				title TEXT NOT NULL,
				spec TEXT NOT NULL,
				targetProject TEXT,
				status TEXT NOT NULL DEFAULT 'intake' CHECK (status IN (${statusList})),
				runId TEXT,
				createdAt TEXT NOT NULL,
				updatedAt TEXT NOT NULL,
				deletedAt TEXT
			);
			CREATE TABLE runs (
				id INTEGER PRIMARY KEY,
				workItemId INTEGER NOT NULL REFERENCES work_items(id),
				runId TEXT,
				status TEXT NOT NULL DEFAULT 'running',
				receipt TEXT,
				startedAt TEXT NOT NULL,
				finishedAt TEXT
			);
			CREATE INDEX runs_workItemId_idx ON runs(workItemId);
			CREATE INDEX work_items_status_idx ON work_items(status) WHERE deletedAt IS NULL;
		`
	},
	{
		// Phase 2: named zeroshot profiles (ADR-0021) and work-item conversations (ADR-0020).
		// Appended, never edited: rows that predate it read profile NULL, which the runner takes as
		// "no flag".
		version: 2,
		sql: `
			ALTER TABLE work_items ADD COLUMN profile TEXT;
			CREATE TABLE chat_messages (
				id INTEGER PRIMARY KEY,
				workItemId INTEGER NOT NULL REFERENCES work_items(id),
				role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
				content TEXT NOT NULL,
				createdAt TEXT NOT NULL
			);
			CREATE INDEX chat_messages_workItemId_idx ON chat_messages(workItemId, id);
		`
	},
	{
		version: 3,
		sql: `
			CREATE TABLE home_messages (
				id INTEGER PRIMARY KEY,
				role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
				content TEXT NOT NULL,
				createdAt TEXT NOT NULL
			);
		`
	}
];

function pragmaNumber(d: DatabaseSync, name: string): number {
	const row = d.prepare(`PRAGMA ${name}`).get() as Record<string, SQLOutputValue> | undefined;
	return Number(row?.[name] ?? 0);
}

/** Bring a database up to SCHEMA_VERSION. Idempotent; safe to call on every open. */
export function migrate(d: DatabaseSync): { from: number; to: number } {
	const from = pragmaNumber(d, 'user_version');
	const pending = MIGRATIONS.filter((m) => m.version > from);
	if (pending.length === 0) return { from, to: from };
	d.exec('BEGIN');
	try {
		for (const m of pending) {
			d.exec(m.sql);
			d.exec(`PRAGMA user_version = ${m.version}`);
		}
		d.exec('COMMIT');
	} catch (e) {
		d.exec('ROLLBACK');
		throw e;
	}
	return { from, to: pragmaNumber(d, 'user_version') };
}

let _db: DatabaseSync | null = null;

/**
 * Open (once per process) the monster.work SQLite at $MONSTER_WORK_HOME/monster.db in WAL mode
 * and migrate it. hooks.server.ts calls this at boot so a broken schema fails the boot, not a
 * request later.
 */
export function db(): DatabaseSync {
	if (_db) return _db;
	fs.mkdirSync(env.home, { recursive: true });
	const d = new DatabaseSync(env.dbPath);
	try {
		d.exec('PRAGMA journal_mode = WAL;');
		d.exec('PRAGMA foreign_keys = ON;');
		migrate(d);
	} catch (e) {
		d.close();
		throw e;
	}
	_db = d;
	return _db;
}

/** Close and forget the singleton (shutdown / tests). The next db() call reopens. */
export function closeDb(): void {
	if (!_db) return;
	_db.close();
	_db = null;
}

/**
 * Runs still `running` in the ledger belonged to a process that is gone (v1: no resume — a
 * restart loses the CLI child). Fail them honestly and send their items back as `failed`.
 * Called once at boot. Returns how many were interrupted.
 */
export function reconcileOrphanRuns(d: DatabaseSync): number {
	const orphans = d.prepare(`SELECT id FROM runs WHERE status = 'running'`).all();
	if (orphans.length === 0) return 0;
	const now = new Date().toISOString();
	d.exec('BEGIN');
	try {
		const failRun = d.prepare(`UPDATE runs SET status = 'failed', finishedAt = ?, receipt = ? WHERE id = ?`);
		for (const o of orphans) {
			const id = Number((o as Record<string, SQLOutputValue>).id);
			failRun.run(now, JSON.stringify({ error: 'interrupted by a restart' }), id);
		}
		d.prepare(`UPDATE work_items SET status = 'failed', updatedAt = ? WHERE status = 'running'`).run(now);
		d.exec('COMMIT');
	} catch (e) {
		d.exec('ROLLBACK');
		throw e;
	}
	return orphans.length;
}
