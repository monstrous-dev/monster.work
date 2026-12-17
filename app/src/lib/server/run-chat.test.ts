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

// ——— pi-engine runs: fork the worker's real session from the receipt ———
// A run that executed on the embedded pi engine settles with receipt { engine: 'pi', sessionId,
// sessionFile }; the chat forks that REAL transcript (seeded: false) instead of seeding from a
// zeroshot ledger — a pi run has no ledger. The fixture rows carry runId NULL + the receipt.

function piFixture() {
	const projectPath = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'proj-pichat-')));
	const forkDir = fs.mkdtempSync(path.join(os.tmpdir(), 'forks-pichat-'));
	const workerFile = path.join(forkDir, 'worker-sess.jsonl');
	fs.writeFileSync(workerFile, '{"type":"session"}\n');
	const database = freshDb();
	setDirectAccess('full', database);
	registerProject({ name: 'pi-chat-proj', path: projectPath }, database);
	database
		.prepare(
			`INSERT INTO work_items (id, publicId, title, spec, status, createdAt, updatedAt, targetProject)
			 VALUES (701, 'pi-chat-item-701', 'Tidy the worker script', 'spec', 'done', '2026-12-17T01:00:00.000Z', '2026-12-17T01:00:00.000Z', ?)`
		)
		.run(projectPath);
	database
		.prepare(
			`INSERT INTO runs (id, workItemId, runId, status, receipt, startedAt, finishedAt)
			 VALUES (801, 701, NULL, 'done', ?, '2026-12-17T01:01:00.000Z', '2026-12-17T01:04:00.000Z')`
		)
		.run(JSON.stringify({ engine: 'pi', sessionId: SESSION_A, sessionFile: workerFile }));
	const cleanup = () => {
		fs.rmSync(projectPath, { recursive: true, force: true });
		fs.rmSync(forkDir, { recursive: true, force: true });
	};
	return { database, projectPath, workerFile, forkDir, cleanup };
}

describe('runChatResponse — pi-engine runs', () => {
	it('forks the receipt session file (seeded false) and binds the row to the project', () => {
		const f = piFixture();
		const forked = path.join(f.forkDir, 'forked.jsonl');
		const sources: string[] = [];
		const out = runChatResponse(801, f.database, {
			forkFn: (source, projectPath) => {
				sources.push(source);
				void projectPath;
				fs.writeFileSync(forked, 'fork of the worker transcript');
				return { getSessionFile: () => forked, appendSessionInfo: () => {} };
			}
		});
		expect(out.status).toBe(201);
		if (out.status === 201) {
			expect(out.body.sessionFile).toBe(forked);
			expect(out.body.seeded).toBe(false); // a real fork, not a ledger seed
			expect(sources).toEqual([f.workerFile]); // the receipt's file, read-only, was the source
			const row = f.database.prepare('SELECT sessionFile FROM direct_sessions WHERE key = ?').get(out.body.key) as
				| { sessionFile: string }
				| undefined;
			expect(row?.sessionFile).toBe(forked);
			// a second call dedupes on the title, exactly like the zeroshot path
			const again = runChatResponse(801, f.database, {
				forkFn: () => ({ getSessionFile: () => null, appendSessionInfo: () => {} })
			});
			expect(again.status).toBe(201);
			if (again.status === 201) expect(again.body.sessionFile).toBe(forked);
		}
		f.cleanup();
	});

	it('falls back to the pi store by session id when the receipt file is gone', () => {
		const f = piFixture();
		fs.rmSync(f.workerFile, { force: true });
		const agentDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pi-agent-chat-'));
		const folder = path.join(agentDir, 'sessions', '--fixture--');
		fs.mkdirSync(folder, { recursive: true });
		const storeFile = path.join(folder, `2026-12-17T01-00-00-000Z_${SESSION_A}.jsonl`);
		fs.writeFileSync(storeFile, '');
		const forked = path.join(f.forkDir, 'from-store.jsonl');
		const out = runChatResponse(801, f.database, {
			piAgentDir: agentDir,
			forkFn: (source) => {
				expect(source).toBe(storeFile); // the store found it by the receipt's session id
				fs.writeFileSync(forked, 'fork');
				return { getSessionFile: () => forked, appendSessionInfo: () => {} };
			}
		});
		expect(out.status).toBe(201);
		if (out.status === 201) expect(out.body.seeded).toBe(false);
		fs.rmSync(agentDir, { recursive: true, force: true });
		f.cleanup();
	});

	it('answers 409 when the pi transcript is gone entirely', () => {
		const f = piFixture();
		fs.rmSync(f.workerFile, { force: true });
		const out = runChatResponse(801, f.database, { piAgentDir: os.tmpdir() });
		expect(out.status).toBe(409);
		if (out.status === 409) expect(out.body.error).toContain('session file is gone');
		f.cleanup();
	});
});
