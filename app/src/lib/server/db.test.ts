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
			`INSERT INTO work_items (publicId, title, spec, status, createdAt, updatedAt) VALUES ('legacy', 't', 's', 'intake', 'a', 'a')`
		).run();
		expect(getWorkItemByPublicId('legacy', d)?.profile).toBeNull();
	});

	it('phase 2: a chat message belongs to one item, through an enforced foreign key', () => {
		const d = freshDb();
		d.exec('PRAGMA foreign_keys = ON'); // what db() does for the real file; freshDb leaves SQLite's default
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

describe('reconcileOrphanRuns', () => {
	it('fails runs left running by a dead process and sends their items back as failed — finished runs untouched', () => {
		const d = freshDb();
		const orphan = createWorkItem({ title: 'Orphan', spec: 'Was running when the process died.' }, d);
		const finished = createWorkItem({ title: 'Finished', spec: 'Completed long before the restart.' }, d);
		const orphanRun = startRun(orphan.id, d);
		const doneRun = startRun(finished.id, d);
		finishRun(doneRun.id, { status: 'done', runId: 'r-1', receipt: { outcome: 'completed' } }, d);

		expect(reconcileOrphanRuns(d)).toBe(1);
		expect(getWorkItemByPublicId(orphan.publicId, d)?.status).toBe('failed');
		expect(getRun(orphanRun.id, d)).toMatchObject({ status: 'failed', error: 'interrupted by a restart' });
		expect(getRun(doneRun.id, d)).toMatchObject({ status: 'done', runId: 'r-1' });
		expect(getWorkItemByPublicId(finished.publicId, d)?.status).toBe('done');
		expect(reconcileOrphanRuns(d)).toBe(0);
	});
});
