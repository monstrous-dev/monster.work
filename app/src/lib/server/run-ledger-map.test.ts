import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { freshDb } from '$lib/server/testing';
import { mapOrphanRunLedgers } from './zeroshot';

// ——— Orphaned ledger mapping (2026-12-15) ———
// A run settled without terminal evidence closes with runId: null while its cluster ledger sits
// in ~/.zeroshot with the whole transcript. The sweep claims each unclaimed ledger for the
// settled run whose item title matches and whose start time is nearest. These tests pin the
// matcher: title required, time window enforced, claims exclusive, running rows untouched.

const T0 = Date.parse('2026-12-15T12:00:00Z');

function fixtureDb(): DatabaseSync {
	return freshDb();
}

function insertRun(db: DatabaseSync, id: number, title: string, spec: string, startedAt: string, status = 'failed'): void {
	db.prepare(
		`INSERT INTO work_items (id, publicId, title, spec, status, createdAt, updatedAt, targetProject)
		 VALUES (?, ?, ?, ?, 'failed', '2026-12-15T00:00:00.000Z', '2026-12-15T00:00:00.000Z', 'E:/proj')
		 RETURNING id`
	).run(id, `orphan-${id}`, title, spec);
	db.prepare(`INSERT INTO runs (id, workItemId, runId, status, startedAt) VALUES (?, ?, NULL, ?, ?)`).run(
		id,
		id,
		status,
		startedAt
	);
}

function writeLedger(zeroshotDir: string, clusterId: string, firstTs: number, headTitle: string): void {
	const d = new DatabaseSync(path.join(zeroshotDir, `${clusterId}.db`));
	d.exec(`
		CREATE TABLE messages (
			id TEXT, timestamp INTEGER, topic TEXT, sender TEXT, receiver TEXT,
			content_text TEXT, content_data TEXT, metadata TEXT, cluster_id TEXT
		);
	`);
	d.prepare(
		'INSERT INTO messages (id, timestamp, topic, sender, receiver, content_text, content_data, metadata, cluster_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
	).run('m1', firstTs, 'AGENT_OUTPUT', 'system', 'broadcast', `# ${headTitle}\n\n## Settlement contract (read first)`, null, null, clusterId);
	d.prepare(
		'INSERT INTO messages (id, timestamp, topic, sender, receiver, content_text, content_data, metadata, cluster_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
	).run('m2', firstTs + 5000, 'AGENT_OUTPUT', 'worker', 'broadcast', 'read the pages, made the edits', null, null, clusterId);
	d.close();
}

describe('mapOrphanRunLedgers', () => {
	it('claims the matching ledger: title in the head, start within the window', () => {
		const db = fixtureDb();
		const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'zs-map-'));
		insertRun(db, 1, 'Fix the login bug', 'The login button never submits on Safari.', new Date(T0).toISOString());
		writeLedger(dir, 'clever-falcon-62', T0 + 2000, 'Fix the login bug');

		expect(mapOrphanRunLedgers(db, { zeroshotDir: dir })).toBe(1);
		expect((db.prepare('SELECT runId FROM runs WHERE id = 1').get() as { runId: string }).runId).toBe('clever-falcon-62');
		fs.rmSync(dir, { recursive: true, force: true });
	});

	it('picks the closest start when two runs share one title, and never double-claims', () => {
		const db = fixtureDb();
		const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'zs-map2-'));
		insertRun(db, 1, 'Audit all pages', 'audit spec one.', new Date(T0).toISOString());
		insertRun(db, 2, 'Audit all pages', 'audit spec two.', new Date(T0 + 420_000).toISOString());
		writeLedger(dir, 'early-ledger', T0 + 2000, 'Audit all pages');
		writeLedger(dir, 'late-ledger', T0 + 422_000, 'Audit all pages');

		expect(mapOrphanRunLedgers(db, { zeroshotDir: dir })).toBe(2);
		const rows = db.prepare('SELECT id, runId FROM runs ORDER BY id').all() as Array<{ id: number; runId: string }>;
		expect(rows.map((r) => r.runId)).toEqual(['early-ledger', 'late-ledger']);
		fs.rmSync(dir, { recursive: true, force: true });
	});

	it('leaves a ledger alone when its start is outside the window or its head names something else', () => {
		const db = fixtureDb();
		const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'zs-map3-'));
		insertRun(db, 1, 'Fix the login bug', 'The login button never submits.', new Date(T0).toISOString());
		writeLedger(dir, 'too-late', T0 + 20 * 60_000, 'Fix the login bug'); // > 15 min after start
		writeLedger(dir, 'other-item', T0 + 2000, 'A totally different document'); // no title/spec match

		expect(mapOrphanRunLedgers(db, { zeroshotDir: dir })).toBe(0);
		expect((db.prepare('SELECT runId FROM runs WHERE id = 1').get() as { runId: string | null }).runId).toBeNull();
		fs.rmSync(dir, { recursive: true, force: true });
	});

	it('skips running rows and ledgers another run row already holds', () => {
		const db = fixtureDb();
		const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'zs-map4-'));
		insertRun(db, 1, 'Fix the login bug', 'The login button never submits.', new Date(T0).toISOString());
		insertRun(db, 2, 'Fix the login bug', 'The login button never submits.', new Date(T0).toISOString(), 'running');
		db.prepare(`INSERT INTO runs (id, workItemId, runId, status, startedAt) VALUES (9, 1, 'already-claimed', 'failed', ?)`).run(
			new Date(T0).toISOString()
		);
		writeLedger(dir, 'already-claimed', T0 + 2000, 'Fix the login bug');
		writeLedger(dir, 'free-ledger', T0 + 2100, 'Fix the login bug');

		// run 9 already holds 'already-claimed'; run 1 (settled) may claim 'free-ledger';
		// run 2 is still running and must stay untouched.
		expect(mapOrphanRunLedgers(db, { zeroshotDir: dir })).toBe(1);
		const r1 = db.prepare('SELECT runId FROM runs WHERE id = 1').get() as { runId: string };
		const r2 = db.prepare('SELECT runId FROM runs WHERE id = 2').get() as { runId: string | null };
		expect(r1.runId).toBe('free-ledger');
		expect(r2.runId).toBeNull();
		fs.rmSync(dir, { recursive: true, force: true });
	});

	it('answers 0 with no orphans and with an unreadable zeroshot dir', () => {
		const db = fixtureDb();
		expect(mapOrphanRunLedgers(db, { zeroshotDir: os.tmpdir() })).toBe(0);
		insertRun(db, 1, 'Fix the login bug', 'spec.', new Date(T0).toISOString());
		expect(mapOrphanRunLedgers(db, { zeroshotDir: path.join(os.tmpdir(), 'definitely-missing-dir') })).toBe(0);
		// cleanup the fixture row
		db.prepare('DELETE FROM runs WHERE id = 1').run();
		db.prepare('DELETE FROM work_items WHERE id = 1').run();
	});
});
