import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { afterEach, describe, expect, it } from 'vitest';
import { migrate, reconcileOrphanRuns, SCHEMA_VERSION } from '$lib/server/db';
import { createWorkItem, finishRun, getRun, getWorkItemByPublicId, startRun } from '$lib/server/workitems';
import { freshDb } from '$lib/server/testing';

let TMP = '';
afterEach(() => {
	if (TMP) fs.rmSync(TMP, { recursive: true, force: true });
	TMP = '';
});

describe('migrate', () => {
	it('creates the three tables and stamps PRAGMA user_version', () => {
		const d = new DatabaseSync(':memory:');
		expect(migrate(d)).toEqual({ from: 0, to: SCHEMA_VERSION });
		const tables = d
			.prepare(`SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name`)
			.all()
			.map((r) => String(r.name));
		expect(tables).toEqual(expect.arrayContaining(['runs', 'settings', 'work_items']));
		expect(d.prepare('PRAGMA user_version').get()).toEqual({ user_version: SCHEMA_VERSION });
	});

	it('is idempotent — a second open applies nothing', () => {
		const d = freshDb();
		expect(migrate(d)).toEqual({ from: SCHEMA_VERSION, to: SCHEMA_VERSION });
	});

	it('turns on WAL for a file database', () => {
		TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'monster-db-'));
		const d = new DatabaseSync(path.join(TMP, 'monster.db'));
		d.exec('PRAGMA journal_mode = WAL;');
		expect(d.prepare('PRAGMA journal_mode').get()).toEqual({ journal_mode: 'wal' });
		d.close();
	});

	it('enforces the status CHECK from the status list', () => {
		const d = freshDb();
		expect(() =>
			d
				.prepare(
					`INSERT INTO work_items (publicId, title, spec, status, createdAt, updatedAt) VALUES ('x', 't', 's', 'bogus', 'a', 'a')`
				)
				.run()
		).toThrow(/CHECK/);
	});

	it('phase 2: work_items carry profile, chat_messages exist, and rows that predate it read null', () => {
		const d = freshDb();
		const columns = d
			.prepare('PRAGMA table_info(work_items)')
			.all()
			.map((r) => String(r.name));
		expect(columns).toContain('profile');
		const chatColumns = d
			.prepare('PRAGMA table_info(chat_messages)')
			.all()
			.map((r) => String(r.name));
		expect(chatColumns).toEqual(['id', 'workItemId', 'role', 'content', 'createdAt']);

		// A row written the phase-1 way (no profile) is still a valid row and reads as "no profile".
		d.prepare(
			`INSERT INTO work_items (publicId, title, spec, status, createdAt, updatedAt) VALUES ('legacy', 't', 's', 'captured', 'a', 'a')`
		).run();
		expect(getWorkItemByPublicId('legacy', d)?.profile).toBeNull();
	});

	it('phase 2: a chat message belongs to one item, through an enforced foreign key', () => {
		const d = freshDb();
		d.exec('PRAGMA foreign_keys = ON'); // node:sqlite's default, restated for the reader
		const it = createWorkItem({ title: 'Chat', spec: 'A conversation about this item.' }, d);
		d.prepare(`INSERT INTO chat_messages (workItemId, role, content, createdAt) VALUES (?, 'user', 'hi', 'now')`).run(
			it.id
		);
		expect(d.prepare('SELECT COUNT(*) AS n FROM chat_messages').get()).toEqual({ n: 1 });
		expect(() =>
			d
				.prepare(`INSERT INTO chat_messages (workItemId, role, content, createdAt) VALUES (9999, 'user', 'hi', 'now')`)
				.run()
		).toThrow();
		expect(() =>
			d
				.prepare(`INSERT INTO chat_messages (workItemId, role, content, createdAt) VALUES (?, 'robot', 'hi', 'now')`)
				.run(it.id)
		).toThrow(/CHECK/);
	});
});

describe('migrate — phase 4 (the mailbox schema)', () => {
	/** A database as a v3 build left it: the old CHECK, a captured-but-never-run row, a run and a chat line. */
	function v3Database(file: string): DatabaseSync {
		const d = new DatabaseSync(file);
		d.exec('PRAGMA journal_mode = WAL;');
		d.exec(`CREATE TABLE work_items (
			id INTEGER PRIMARY KEY, publicId TEXT NOT NULL UNIQUE, title TEXT NOT NULL, spec TEXT NOT NULL, targetProject TEXT,
			status TEXT NOT NULL DEFAULT 'intake' CHECK (status IN ('intake', 'running', 'review', 'done', 'failed')),
			runId TEXT, createdAt TEXT NOT NULL, updatedAt TEXT NOT NULL, deletedAt TEXT);
		ALTER TABLE work_items ADD COLUMN profile TEXT;
		CREATE TABLE runs (id INTEGER PRIMARY KEY, workItemId INTEGER NOT NULL REFERENCES work_items(id), runId TEXT,
			status TEXT NOT NULL DEFAULT 'running', receipt TEXT, startedAt TEXT NOT NULL, finishedAt TEXT);
		CREATE TABLE chat_messages (id INTEGER PRIMARY KEY, workItemId INTEGER NOT NULL REFERENCES work_items(id),
			role TEXT NOT NULL CHECK (role IN ('user', 'assistant')), content TEXT NOT NULL, createdAt TEXT NOT NULL);
		CREATE TABLE home_messages (id INTEGER PRIMARY KEY, role TEXT NOT NULL, content TEXT NOT NULL, createdAt TEXT NOT NULL);
		PRAGMA user_version = 3;`);
		d.prepare(
			`INSERT INTO work_items (id, publicId, title, spec, status, createdAt, updatedAt) VALUES (1, 'old', 'Never ran', 's', 'intake', 'a', 'b')`
		).run();
		d.prepare(
			`INSERT INTO work_items (id, publicId, title, spec, status, createdAt, updatedAt) VALUES (2, 'ran', 'Already ran', 's', 'done', 'a', 'b')`
		).run();
		d.prepare(`INSERT INTO runs (workItemId, status, startedAt, finishedAt) VALUES (2, 'done', 'a', 'b')`).run();
		d.prepare(`INSERT INTO chat_messages (workItemId, role, content, createdAt) VALUES (2, 'user', 'hi', 'now')`).run();
		return d;
	}

	it('rebuilds work_items under enforced foreign keys: same ids, runs and chat lines still attached', () => {
		TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'monster-db-'));
		const file = path.join(TMP, 'monster.db');
		v3Database(file).close();
		const d = new DatabaseSync(file);
		d.exec('PRAGMA foreign_keys = ON;'); // what db() does
		expect(migrate(d)).toEqual({ from: 3, to: SCHEMA_VERSION });
		expect(Number(d.prepare('PRAGMA foreign_keys').get()?.foreign_keys)).toBe(1);
		expect(d.prepare('PRAGMA foreign_key_check').all()).toEqual([]);
		expect(d.prepare('SELECT COUNT(*) AS n FROM runs').get()).toEqual({ n: 1 });
		expect(d.prepare('SELECT COUNT(*) AS n FROM chat_messages').get()).toEqual({ n: 1 });
		// The new columns exist and the CHECK knows the new vocabulary.
		const columns = d
			.prepare('PRAGMA table_info(work_items)')
			.all()
			.map((r) => String(r.name));
		expect(columns).toEqual(
			expect.arrayContaining(['deliveryLevel', 'lastRunNote', 'readAt', 'recap', 'blockedBy', 'createdAt', 'updatedAt'])
		);
		expect(() =>
			d
				.prepare(
					`INSERT INTO work_items (publicId, title, spec, status, createdAt, updatedAt) VALUES ('q', 't', 's', 'queued', 'a', 'a')`
				)
				.run()
		).not.toThrow();
		expect(() =>
			d
				.prepare(
					`INSERT INTO work_items (publicId, title, spec, status, createdAt, updatedAt) VALUES ('x', 't', 's', 'intake', 'a', 'a')`
				)
				.run()
		).toThrow(/CHECK/);
		d.close(); // before afterEach rmSync — Windows refuses to delete an open file
	});

	it('turns a v1 intake row into captured with a note, so the processor leaves it alone; a finished row keeps its status', () => {
		TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'monster-db-'));
		const file = path.join(TMP, 'monster.db');
		v3Database(file).close();
		const d = new DatabaseSync(file);
		migrate(d);
		expect(getWorkItemByPublicId('old', d)).toMatchObject({
			status: 'captured',
			deliveryLevel: 'leave-local',
			lastRunNote: expect.stringContaining('v1 ledger'),
			readAt: null,
			blockedBy: []
		});
		expect(getWorkItemByPublicId('ran', d)).toMatchObject({
			status: 'done',
			lastRunNote: null,
			latestRun: { status: 'done' }
		});
		expect(d.prepare('SELECT COUNT(*) AS n FROM item_events').get()).toEqual({ n: 0 });
		d.close();
	});

	it('an in-memory database ends with foreign keys enforced, as node:sqlite opens them', () => {
		const d = freshDb();
		expect(Number(d.prepare('PRAGMA foreign_keys').get()?.foreign_keys)).toBe(1);
		expect(d.prepare('PRAGMA foreign_key_check').all()).toEqual([]);
	});
});

describe('reconcileOrphanRuns', () => {
	it('fails runs left running by a dead process and sends their items back as failed — finished runs untouched', () => {
		const d = freshDb();
		const orphan = createWorkItem({ title: 'Orphan', spec: 'Was running when the process died.' }, d);
		const finished = createWorkItem({ title: 'Finished', spec: 'Completed long before the restart.' }, d);
		const orphanRun = startRun(orphan.id, d);
		const doneRun = startRun(finished.id, d);
		finishRun(doneRun.id, { status: 'done', runId: 'r-1', receipt: { outcome: 'completed' } }, d);

		expect(reconcileOrphanRuns(d)).toBe(1);
		expect(getWorkItemByPublicId(orphan.publicId, d)).toMatchObject({
			status: 'failed',
			lastRunNote: 'interrupted by a restart'
		});
		expect(getRun(orphanRun.id, d)).toMatchObject({ status: 'failed', error: 'interrupted by a restart' });
		expect(getRun(doneRun.id, d)).toMatchObject({ status: 'done', runId: 'r-1' });
		expect(getWorkItemByPublicId(finished.publicId, d)?.status).toBe('done');
		expect(reconcileOrphanRuns(d)).toBe(0);
	});

	it('settles a graph walk parked at its approval gate as interrupted, failing the item only when the run is still its latest', () => {
		const d = freshDb();
		const parked = createWorkItem({ title: 'Parked', spec: 'Paused at the approval gate when the process died.' }, d);
		const gateRun = startRun(parked.id, d);
		finishRun(gateRun.id, { status: 'review', runId: null, receipt: { engine: 'pi', graphWalk: { currentNode: 'approve', loops: 0, notes: [], outcomes: [], workerSessionId: null, workerSessionFile: null } } }, d);
		// a run parked 'review' with NO graphWalk in its receipt (not a graph pause) — must stay untouched
		const classic = createWorkItem({ title: 'Classic gate', spec: 'Review parked without a graph walk.' }, d);
		const classicRun = startRun(classic.id, d);
		finishRun(classicRun.id, { status: 'review', runId: 'r-9', receipt: { note: 'awaiting a decision' } }, d);
		expect(getWorkItemByPublicId(classic.publicId, d)?.status).toBe('review');

		expect(reconcileOrphanRuns(d)).toBe(1);
		expect(getRun(gateRun.id, d)).toMatchObject({ status: 'failed', error: 'interrupted at the approval gate by a restart' });
		expect(getWorkItemByPublicId(parked.publicId, d)).toMatchObject({
			status: 'failed',
			lastRunNote: 'interrupted at the approval gate by a restart'
		});
		expect(getWorkItemByPublicId(classic.publicId, d)?.status).toBe('review'); // the classic gate keeps its review
		expect(getRun(classicRun.id, d)?.status).toBe('review'); // untouched — it was never a graph pause
		expect(reconcileOrphanRuns(d)).toBe(0);
	});
});
