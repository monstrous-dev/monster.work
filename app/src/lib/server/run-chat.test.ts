import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { freshDb } from '$lib/server/testing';
import { registerProject } from '$lib/server/projects';
import { setDirectAccess } from '$lib/server/access';
import { runChatResponse, SEED_MAX } from './run-chat';

// ——— Open a run's session for chat (2026-12-15) ———
// zeroshot launches pi workers with `--no-session`, so a run's conversation lives only in the
// ledger. The chat surface seeds a fresh pi session whose first user message carries the run's
// full transcript, bound to the project folder, then hands it to the direct-session wire. These
// tests pin the resolution chain with fixture ledgers and a recorded seed — never a real runtime.

const SESSION_A = '01a27a1a-7c9b-7427-aea1-d6e12dfff240';

function createMessagesTable(d: DatabaseSync): void {
	d.exec(`
		CREATE TABLE messages (
			id TEXT, timestamp INTEGER, topic TEXT, sender TEXT, receiver TEXT,
			content_text TEXT, content_data TEXT, metadata TEXT, cluster_id TEXT
		);
	`);
}

function insertWorkerSession(d: DatabaseSync, sessionId: string, at: number): void {
	d.prepare(
		'INSERT INTO messages (id, timestamp, topic, sender, receiver, content_text, content_data, metadata, cluster_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
	).run(
		`msg_${at}`,
		at,
		'PI_STREAM',
		'worker',
		'broadcast',
		null,
		JSON.stringify({ type: 'json', line: JSON.stringify({ type: 'session', version: 3, id: sessionId }) }),
		null,
		'fixture-run'
	);
}

function insertTurn(d: DatabaseSync, sender: string, text: string, at: number): void {
	d.prepare(
		'INSERT INTO messages (id, timestamp, topic, sender, receiver, content_text, content_data, metadata, cluster_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
	).run(`msg_t_${at}`, at, 'AGENT_OUTPUT', sender, 'broadcast', text, null, null, 'fixture-run');
}

/** A registered project on a real temp dir + a run row + a ledger naming the worker session + a couple of turns. */
function fixture() {
	const zeroshotDir = fs.mkdtempSync(path.join(os.tmpdir(), 'zs-chat-'));
	const projectPath = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'proj-chat-')));
	const database = freshDb();
	setDirectAccess('full', database);
	registerProject({ name: 'chat-proj', path: projectPath }, database);
	const item = database
		.prepare(
			`INSERT INTO work_items (id, publicId, title, spec, status, createdAt, updatedAt, targetProject)
			 VALUES (501, 'chat-item-501', 'Fix the login bug', 'spec', 'failed', '2026-12-15T01:00:00.000Z', '2026-12-15T01:00:00.000Z', ?)
			 RETURNING id`
		)
		.get(projectPath) as { id: number };
	database
		.prepare('INSERT INTO runs (id, workItemId, runId, status, startedAt) VALUES (601, ?, ?, ?, ?)')
		.run(item.id, 'engine-run-601', 'failed', '2026-12-15T01:00:00.000Z');
	const ledger = new DatabaseSync(path.join(zeroshotDir, 'engine-run-601.db'));
	createMessagesTable(ledger);
	insertWorkerSession(ledger, SESSION_A, Date.parse('2026-12-15T01:00:00Z'));
	insertTurn(ledger, 'worker', 'I read styles.css and added the favicon link to all five pages.', 1);
	insertTurn(ledger, 'validator', '{"approved": true, "errors": []}', 2);
	ledger.close();
	const cleanup = () => {
		fs.rmSync(zeroshotDir, { recursive: true, force: true });
		fs.rmSync(projectPath, { recursive: true, force: true });
	};
	return { database, projectPath, zeroshotDir, cleanup };
}

/** The recorded seed: writes the seed text into a real file in dir, like SessionManager.create would. */
const seedInto = (dir: string) => (projectPath: string, seedText: string) => {
	const file = path.join(dir, `seed-${path.basename(projectPath)}.jsonl`);
	fs.writeFileSync(file, seedText);
	return { getSessionFile: () => file };
};

describe('runChatResponse', () => {
	it('seeds a session from the ledger, binds the row to the project, and returns the chat key', () => {
		const f = fixture();
		const seedDir = fs.mkdtempSync(path.join(os.tmpdir(), 'seeds-'));
		const out = runChatResponse(601, f.database, { zeroshotDir: f.zeroshotDir, seedFn: seedInto(seedDir) });
		expect(out.status).toBe(201);
		if (out.status === 201) {
			expect(out.body.seeded).toBe(true);
			expect(out.body.title).toBe('Run #601 — Fix the login bug');
			const seed = fs.readFileSync(out.body.sessionFile, 'utf8');
			expect(seed).toContain('This session continues a zeroshot run');
			expect(seed).toContain('added the favicon link');
			const row = f.database
				.prepare('SELECT projectId, sessionFile, title FROM direct_sessions WHERE key = ?')
				.get(out.body.key) as { projectId: number; sessionFile: string; title: string };
			expect(row.title).toBe('Run #601 — Fix the login bug');
			expect(row.sessionFile).toBe(out.body.sessionFile);
		}
		f.cleanup();
		fs.rmSync(seedDir, { recursive: true, force: true });
	});

	it('is idempotent: a second open reuses the same row and seed (seeded: false)', () => {
		const f = fixture();
		const seedDir = fs.mkdtempSync(path.join(os.tmpdir(), 'seeds-'));
		let seeds = 0;
		const countingSeed = (projectPath: string, seedText: string) => {
			seeds++;
			return seedInto(seedDir)(projectPath, seedText);
		};
		const first = runChatResponse(601, f.database, { zeroshotDir: f.zeroshotDir, seedFn: countingSeed });
		const second = runChatResponse(601, f.database, { zeroshotDir: f.zeroshotDir, seedFn: countingSeed });
		expect(first.status).toBe(201);
		expect(second.status).toBe(201);
		if (first.status === 201 && second.status === 201) {
			expect(second.body.key).toBe(first.body.key);
			expect(second.body.seeded).toBe(false);
			expect(seeds).toBe(1);
		}
		f.cleanup();
		fs.rmSync(seedDir, { recursive: true, force: true });
	});

	it('refuses honestly: unknown run, no engine id, empty ledger, unregistered project, direct mode off', () => {
		const f = fixture();
		const seedDir = fs.mkdtempSync(path.join(os.tmpdir(), 'seeds2-'));

		expect(runChatResponse(999999).status).toBe(404);

		const noId = f.database
			.prepare(`INSERT INTO work_items (id, publicId, title, spec, status, createdAt, updatedAt, targetProject)
				VALUES (502, 'chat-item-502', 't', 'spec', 'failed', '2026-12-15T01:00:00.000Z', '2026-12-15T01:00:00.000Z', ?)
				RETURNING id`)
			.get(f.projectPath) as { id: number };
		f.database
			.prepare('INSERT INTO runs (id, workItemId, runId, status, startedAt) VALUES (602, ?, NULL, ?, ?)')
			.run(noId.id, 'failed', '2026-12-15T01:00:00.000Z');
		const noIdOut = runChatResponse(602, f.database);
		expect(noIdOut.status).toBe(409);
		if (noIdOut.status === 409) expect(noIdOut.body.error).toContain('never reached the engine');

		const empty = runChatResponse(601, f.database, { zeroshotDir: os.tmpdir(), seedFn: seedInto(seedDir) });
		expect(empty.status).toBe(409);
		if (empty.status === 409) expect(empty.body.error).toContain('no transcript');

		const unregistered = f.database
			.prepare(`INSERT INTO work_items (id, publicId, title, spec, status, createdAt, updatedAt, targetProject)
				VALUES (503, 'chat-item-503', 'u', 'spec', 'failed', '2026-12-15T01:00:00.000Z', '2026-12-15T01:00:00.000Z', 'E:/nowhere-chat')
				RETURNING id`)
			.get() as { id: number };
		f.database
			.prepare('INSERT INTO runs (id, workItemId, runId, status, startedAt) VALUES (603, ?, ?, ?, ?)')
			.run(unregistered.id, 'engine-run-603', 'failed', '2026-12-15T01:00:00.000Z');
		const ledger = new DatabaseSync(path.join(f.zeroshotDir, 'engine-run-603.db'));
		createMessagesTable(ledger);
		insertWorkerSession(ledger, SESSION_A, Date.parse('2026-12-15T01:01:00Z'));
		ledger.close();
		const unregOut = runChatResponse(603, f.database, { zeroshotDir: f.zeroshotDir, seedFn: seedInto(seedDir) });
		expect(unregOut.status).toBe(409);
		if (unregOut.status === 409) expect(unregOut.body.error).toContain('not registered');

		setDirectAccess('off', f.database);
		const offOut = runChatResponse(601, f.database, { zeroshotDir: f.zeroshotDir, seedFn: seedInto(seedDir) });
		expect(offOut.status).toBe(403);
		if (offOut.status === 403) expect(offOut.body.error).toContain('direct mode is off');

		f.cleanup();
		fs.rmSync(seedDir, { recursive: true, force: true });
	});

	it('caps a monster transcript at the seed budget', () => {
		const f = fixture();
		const ledger = new DatabaseSync(path.join(f.zeroshotDir, 'engine-run-601.db'));
		// one row clips at MAX_TEXT, so the budget is crossed with many near-cap turns
		for (let i = 0; i < 30; i++) insertTurn(ledger, 'worker', 'y'.repeat(2000), 9 + i);
		ledger.close();
		const out = runChatResponse(601, f.database, { zeroshotDir: f.zeroshotDir, seedFn: seedInto(fs.mkdtempSync(path.join(os.tmpdir(), 'seeds3-'))) });
		expect(out.status).toBe(201);
		if (out.status === 201) {
			const seed = fs.readFileSync(out.body.sessionFile, 'utf8');
			expect(seed.length).toBeLessThan(SEED_MAX + 8000);
			expect(seed).toContain('[transcript truncated');
		}
		f.cleanup();
	});
});
