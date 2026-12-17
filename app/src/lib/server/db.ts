import fs from 'node:fs';
import { DatabaseSync, type SQLOutputValue } from 'node:sqlite';
import { env } from '$lib/server/env';
import { seedWorkTypeGraphs } from '$lib/server/seed';
import { DELIVERY_LEVELS, ITEM_EVENT_KINDS, STATUSES } from '$lib/types';

// Node's built-in synchronous SQLite (node:sqlite, Node >= 22) — no native addon, no extra
// dependency. Single-operator local app, so the synchronous API is exactly right here.

export const SCHEMA_VERSION = 13;

const statusList = STATUSES.map((s) => `'${s}'`).join(', ');
const deliveryList = DELIVERY_LEVELS.map((l) => `'${l}'`).join(', ');
const eventKindList = ITEM_EVENT_KINDS.map((k) => `'${k}'`).join(', ');

// One migration per step. Run the steps above the stored PRAGMA user_version, in order, inside a
// transaction, then bump the version. Never edit a shipped step — append a new one.
interface Migration {
	version: number;
	sql: string;
	/** The step drops and recreates a table other tables reference: foreign keys are switched off around it (a PRAGMA that is a no-op inside a transaction). */
	rebuildsForeignKeyParent?: boolean;
}

const MIGRATIONS: ReadonlyArray<Migration> = [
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
		// Phase 2: named work types (ADR-0021) and work-item conversations (ADR-0020).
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
	},
	{
		// Chief parity: the mailbox vocabulary (captured … dropped), delivery levels, read state, the
		// hamster recap and item dependencies on work_items; the feed's item_events table. SQLite
		// cannot ALTER a CHECK, so work_items is rebuilt once — same rows and ids, runs and
		// chat_messages keep pointing at them. A v1 `intake` row was filed but never classified: it
		// becomes `captured` with a note, so the background processor leaves it for the person.
		version: 4,
		rebuildsForeignKeyParent: true,
		sql: `
			CREATE TABLE work_items_v4 (
				id INTEGER PRIMARY KEY,
				publicId TEXT NOT NULL UNIQUE,
				title TEXT NOT NULL,
				spec TEXT NOT NULL,
				targetProject TEXT,
				profile TEXT,
				status TEXT NOT NULL DEFAULT 'captured' CHECK (status IN (${statusList})),
				runId TEXT,
				deliveryLevel TEXT NOT NULL DEFAULT 'leave-local' CHECK (deliveryLevel IN (${deliveryList})),
				lastRunNote TEXT,
				readAt TEXT,
				recap TEXT,
				blockedBy TEXT NOT NULL DEFAULT '[]',
				createdAt TEXT NOT NULL,
				updatedAt TEXT NOT NULL,
				deletedAt TEXT
			);
			INSERT INTO work_items_v4 (id, publicId, title, spec, targetProject, profile, status, runId, deliveryLevel,
				lastRunNote, readAt, recap, blockedBy, createdAt, updatedAt, deletedAt)
			SELECT id, publicId, title, spec, targetProject, profile,
				CASE status WHEN 'intake' THEN 'captured' ELSE status END,
				runId, 'leave-local',
				CASE status WHEN 'intake' THEN 'imported from the v1 ledger — classify it or run it by hand' ELSE NULL END,
				NULL, NULL, '[]', createdAt, updatedAt, deletedAt
			FROM work_items;
			DROP TABLE work_items;
			ALTER TABLE work_items_v4 RENAME TO work_items;
			CREATE INDEX work_items_status_idx ON work_items(status) WHERE deletedAt IS NULL;
			CREATE TABLE item_events (
				id INTEGER PRIMARY KEY,
				workItemId INTEGER NOT NULL REFERENCES work_items(id),
				kind TEXT NOT NULL CHECK (kind IN (${eventKindList})),
				text TEXT NOT NULL,
				createdAt TEXT NOT NULL
			);
			CREATE INDEX item_events_workItemId_idx ON item_events(workItemId, id);
		`
	},
	{
		// The project registry: every folder work targets must be registered first. Items keep their
		// own targetProject string; this table is the gate and the Chief's map of where work lives.
		version: 5,
		sql: `
			CREATE TABLE projects (
				id INTEGER PRIMARY KEY,
				name TEXT NOT NULL,
				path TEXT NOT NULL UNIQUE,
				createdAt TEXT NOT NULL
			);
			CREATE INDEX projects_name_idx ON projects(name);
		`
	},
	{
		// Work types: was the item's delivery level chosen by the person (1) or still the creation
		// default (0)? The work-type default only applies while the person never picked one.
		version: 6,
		sql: `
			ALTER TABLE work_items ADD COLUMN deliverySet INTEGER NOT NULL DEFAULT 0;
		`
	},
	{
		// Work-type process graphs (chief's archetype stack): each work type carries ONE versioned
		// graph (work_type_graphs → its active graph_versions row), a chat may propose edits as
		// work_type_drafts (pending → approved/rejected), and work_type_chat is the dock's display
		// + audit trail. Items pin the graph version they were queued with (NULL = the type's
		// active graph at run time, for rows that predate the pin).
		version: 7,
		sql: `
			CREATE TABLE work_type_graphs (
				id INTEGER PRIMARY KEY,
				key TEXT NOT NULL UNIQUE,
				currentVersionId INTEGER REFERENCES graph_versions(id),
				createdAt TEXT NOT NULL,
				updatedAt TEXT NOT NULL
			);
			CREATE TABLE graph_versions (
				id INTEGER PRIMARY KEY,
				typeKey TEXT NOT NULL REFERENCES work_type_graphs(key),
				version INTEGER NOT NULL,
				spec TEXT NOT NULL,
				note TEXT,
				createdAt TEXT NOT NULL,
				updatedAt TEXT NOT NULL,
				UNIQUE (typeKey, version)
			);
			CREATE TABLE work_type_drafts (
				id INTEGER PRIMARY KEY,
				typeKey TEXT NOT NULL REFERENCES work_type_graphs(key),
				baseVersionId INTEGER NOT NULL REFERENCES graph_versions(id),
				spec TEXT NOT NULL,
				summary TEXT,
				status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
				decidedAt TEXT,
				createdAt TEXT NOT NULL,
				updatedAt TEXT NOT NULL
			);
			CREATE TABLE work_type_chat (
				id INTEGER PRIMARY KEY,
				typeKey TEXT NOT NULL REFERENCES work_type_graphs(key) ON DELETE CASCADE,
				role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
				text TEXT NOT NULL,
				draftId INTEGER REFERENCES work_type_drafts(id),
				createdAt TEXT NOT NULL
			);
			CREATE INDEX work_type_chat_typeKey_idx ON work_type_chat(typeKey, id);
			CREATE INDEX work_type_drafts_typeKey_idx ON work_type_drafts(typeKey);
			ALTER TABLE work_items ADD COLUMN graphVersionId INTEGER REFERENCES graph_versions(id);
		`
	},
	{
		// The direct | managed workbench (2026-12-08): named direct sessions per project (a full
		// coding-agent session living in the project folder), a project-level event ledger (direct
		// turns and tool calls are recorded, not just chat), one dev-server row per project (its
		// recorded pid is the ONLY thing that may ever kill it), a per-item steering note that the
		// NEXT run's input carries, and a per-project dev command for the preview chip.
		version: 8,
		sql: `
			CREATE TABLE direct_sessions (
				id INTEGER PRIMARY KEY,
				projectId INTEGER NOT NULL REFERENCES projects(id),
				key TEXT NOT NULL UNIQUE,
				title TEXT NOT NULL,
				sessionFile TEXT,
				armedAt TEXT,
				createdAt TEXT NOT NULL,
				lastUsedAt TEXT NOT NULL
			);
			CREATE INDEX direct_sessions_project_idx ON direct_sessions(projectId);
			CREATE TABLE project_events (
				id INTEGER PRIMARY KEY,
				projectId INTEGER NOT NULL REFERENCES projects(id),
				kind TEXT NOT NULL,
				text TEXT NOT NULL,
				createdAt TEXT NOT NULL
			);
			CREATE INDEX project_events_project_idx ON project_events(projectId);
			CREATE TABLE dev_servers (
				id INTEGER PRIMARY KEY,
				projectId INTEGER NOT NULL UNIQUE REFERENCES projects(id),
				pid INTEGER,
				port INTEGER,
				url TEXT,
				status TEXT NOT NULL DEFAULT 'stopped' CHECK (status IN ('stopped', 'starting', 'running', 'failed')),
				logPath TEXT,
				startedAt TEXT,
				error TEXT
			);
			ALTER TABLE work_items ADD COLUMN steeringNote TEXT;
			ALTER TABLE projects ADD COLUMN devCommand TEXT;
		`
	},
	{
		// The demo project ships with the app and can be hidden from every surface via the
		// Settings → Demo toggle: hidden = out of the registry, the board, the backlog and the
		// workbench, without deleting the folder, the items or the sessions.
		version: 9,
		sql: `
			ALTER TABLE projects ADD COLUMN hidden INTEGER NOT NULL DEFAULT 0;
		`
	},
	{
		// The shared pi session store (2026-12-10): when a work item lands done, its conversation
		// is forked into pi's native per-project store so a pi terminal's /resume in the project
		// folder shows the context hand-off. The fork path is recorded once — idempotency mark.
		version: 10,
		sql: `
			ALTER TABLE work_items ADD COLUMN handoffSessionFile TEXT;
		`
	},
	{
		// Soft unregister (2026-12-14): v8's direct_sessions, project_events and dev_servers all
		// reference projects(id) with foreign keys ON and no ON DELETE action, so the hard DELETE
		// in deleteProject threw FOREIGN KEY constraint failed for any project with a workbench
		// session or event history. Unregister now FLAGS the row instead of removing it: the id
		// stays stable, every child keeps its parent, and re-registering the folder re-arms the
		// same row — the dialog's "re-registering brings them back" becomes literally true.
		version: 11,
		sql: `
			ALTER TABLE projects ADD COLUMN unregisteredAt TEXT;
		`
	},
	{
		// Composition (SFE) attachment (2026-12-15): each work item may carry the Surface · Core
		// Feature · Entity it belongs to, as a JSON SfeAssignment. NULL = never assigned (the SFE
		// tool is off, or the item predates the tool).
		version: 12,
		sql: `
			ALTER TABLE work_items ADD COLUMN sfe TEXT;
		`
	},
	{
		// The sidebar notifications (2026-12-15): background SFE scans finish without the user
		// watching and leave a short-lived notification here (title, body, project, read state).
		version: 13,
		sql: `
			CREATE TABLE notifications (
				id INTEGER PRIMARY KEY,
				kind TEXT NOT NULL,
				title TEXT NOT NULL,
				body TEXT NOT NULL,
				projectPath TEXT,
				createdAt TEXT NOT NULL,
				readAt TEXT
			);
			CREATE INDEX notifications_createdAt_idx ON notifications(id DESC);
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
	// SQLite's own recipe for rebuilding a parent table: PRAGMA foreign_keys = OFF, BEGIN, copy,
	// drop, rename, COMMIT, then foreign_key_check — and the pragma does nothing inside a transaction.
	const wasForeignKeyed = pragmaNumber(d, 'foreign_keys') === 1;
	const rebuild = pending.some((m) => m.rebuildsForeignKeyParent);
	if (rebuild && wasForeignKeyed) d.exec('PRAGMA foreign_keys = OFF;');
	d.exec('BEGIN');
	try {
		for (const m of pending) {
			d.exec(m.sql);
			d.exec(`PRAGMA user_version = ${m.version}`);
		}
		d.exec('COMMIT');
	} catch (e) {
		d.exec('ROLLBACK');
		if (rebuild && wasForeignKeyed) d.exec('PRAGMA foreign_keys = ON;');
		throw e;
	}
	if (rebuild && wasForeignKeyed) {
		d.exec('PRAGMA foreign_keys = ON;');
		const broken = d.prepare('PRAGMA foreign_key_check').all();
		if (broken.length > 0) {
			throw new Error(`[monster.work] migration left ${broken.length} row(s) that break a foreign key`);
		}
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
		seedWorkTypeGraphs(d);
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
	// Survival semantics (0.15.0): pi graph walks survive restarts. A run whose receipt carries a
	// graph walk with a worker session file on disk is LEFT AS-IS — the boot resume pass
	// (resumeInterruptedPiRuns in pirun.ts) continues it after this reconciliation. Parked
	// approval gates (status 'review' + graphWalk) are also left: the walk reached its human
	// gate, and approve/reject work across restarts (delivery.ts's gate-less fallback settles
	// them without any walker alive). Everything else — zeroshot-era children, pi runs with no
	// resumable state — is failed honestly, and their items come back as failed.
	const resumable = (receiptText: string | null | undefined): boolean => {
		if (!receiptText || !receiptText.includes('graphWalk')) return false;
		try {
			const receipt = JSON.parse(receiptText) as {
				engine?: string;
				graphWalk?: { workerSessionFile?: string | null };
			};
			if (receipt.engine !== 'pi') return false;
			const file = receipt.graphWalk?.workerSessionFile;
			return typeof file === 'string' && file.length > 0 && fs.existsSync(file);
		} catch {
			return false;
		}
	};

	const orphans = d.prepare(`SELECT id, receipt FROM runs WHERE status = 'running'`).all();
	const pauses = d
		.prepare(`SELECT id, workItemId FROM runs WHERE status = 'review' AND receipt LIKE '%graphWalk%'`)
		.all();
	const plain = d.prepare(`SELECT id FROM runs WHERE status = 'review' AND receipt NOT LIKE '%graphWalk%'`).all();
	if (orphans.length === 0 && pauses.length === 0 && plain.length === 0) return 0;
	const now = new Date().toISOString();
	let kept = 0;
	d.exec('BEGIN');
	try {
		const failRun = d.prepare(`UPDATE runs SET status = 'failed', finishedAt = ?, receipt = ? WHERE id = ?`);
		for (const o of orphans) {
			const rec = o as Record<string, SQLOutputValue>;
			const id = Number(rec.id);
			if (resumable(rec.receipt as string)) {
				kept++;
				continue; // the boot resume pass continues this walk
			}
			failRun.run(now, JSON.stringify({ error: 'interrupted by a restart' }), id);
			d.prepare(
				`UPDATE work_items SET status = 'failed', lastRunNote = 'interrupted by a restart', readAt = NULL, updatedAt = ? WHERE id = (SELECT workItemId FROM runs WHERE id = ?) AND status = 'running'`
			).run(now, id);
		}
		// Parked graph walks stay parked — approve/reject work across restarts.
		void pauses;
		d.exec('COMMIT');
	} catch (e) {
		d.exec('ROLLBACK');
		throw e;
	}
	return orphans.length - kept;
}
