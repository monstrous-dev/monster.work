import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { db } from '$lib/server/db';
import { extractPiSessions, findSessionFile, pickPiSession, runTerminalResponse } from './session-terminal';

// ——— Open a run's session in a terminal (2026-12-15) ———
// The terminal route resolves run row -> zeroshot ledger -> the worker's pi session id
// (raw "type":"session" events) -> the session file in pi's per-folder store, then spawns
// one detached terminal resuming it. These tests pin the resolution chain with fixture
// ledgers and stores, and a recorded spawn so no test ever opens a real window.

const T0 = Date.parse('2026-12-15T01:00:00Z');
const SESSION_A = '01a27a1a-7c9b-7427-aea1-d6e12dfff240';
const SESSION_B = '01a27a1e-5143-7467-876b-1dddcd2826a3';

function createMessagesTable(d: DatabaseSync): void {
	d.exec(`
		CREATE TABLE messages (
			id TEXT, timestamp INTEGER, topic TEXT, sender TEXT, receiver TEXT,
			content_text TEXT, content_data TEXT, metadata TEXT, cluster_id TEXT
		);
	`);
}

function insertRaw(d: DatabaseSync, sender: string, rawLine: string, at: number): void {
	d.prepare(
		'INSERT INTO messages (id, timestamp, topic, sender, receiver, content_text, content_data, metadata, cluster_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
	).run(
		`msg_${at}_${Math.random()}`,
		at,
		'PI_STREAM',
		sender,
		'broadcast',
		null,
		JSON.stringify({ type: 'json', line: rawLine }),
		null,
		'fixture-run'
	);
}

function addRunRow(
	d: DatabaseSync,
	id: number,
	publicId: string,
	runId: string | null,
	targetProject: string | null
): void {
	d.prepare(
		'INSERT INTO work_items (id, publicId, title, spec, status, createdAt, updatedAt, targetProject) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
	).run(id, publicId, `item ${id}`, 'spec', 'done', '2026-12-15T01:00:00.000Z', '2026-12-15T01:00:00.000Z', targetProject);
	d.prepare('INSERT INTO runs (id, workItemId, runId, status, startedAt) VALUES (?, ?, ?, ?, ?)').run(
		id,
		id,
		runId,
		'done',
		'2026-12-15T01:00:00.000Z'
	);
}

describe('extractPiSessions', () => {
	it('reads the worker and validator session ids from the wrapped ledger lines, in order', () => {
		const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'zs-ledger-'));
		const d = new DatabaseSync(path.join(dir, 'fixture-run.db'));
		createMessagesTable(d);
		insertRaw(d, 'worker', JSON.stringify({ type: 'session', version: 3, id: SESSION_A }), T0);
		insertRaw(d, 'validator', JSON.stringify({ type: 'session', version: 3, id: SESSION_B }), T0 + 1);
		insertRaw(d, 'worker', JSON.stringify({ type: 'message_start', role: 'user' }), T0 + 2);
		insertRaw(d, 'system', 'plain noise, not json', T0 + 3);
		d.close();

		const refs = extractPiSessions('fixture-run', { zeroshotDir: dir });
		expect(refs.map((r) => `${r.sender}:${r.id}`)).toEqual([`worker:${SESSION_A}`, `validator:${SESSION_B}`]);
		fs.rmSync(dir, { recursive: true, force: true });
	});

	it('falls back to the .log artifact when the ledger is gone', () => {
		const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'zs-logs-'));
		fs.writeFileSync(
			path.join(dir, 'fixture-run.log'),
			[JSON.stringify({ type: 'session', version: 3, id: SESSION_A }), '', 'noise'].join('\n')
		);
		const refs = extractPiSessions('fixture-run', { zeroshotDir: dir });
		expect(refs).toHaveLength(1);
		expect(refs[0]).toMatchObject({ id: SESSION_A, sender: 'worker' });
		fs.rmSync(dir, { recursive: true, force: true });
	});

	it('answers [] for a missing ledger, a path traversal id, and a ledger with no session lines', () => {
		expect(extractPiSessions('no-such-run', { zeroshotDir: os.tmpdir() })).toEqual([]);
		expect(extractPiSessions('../escape')).toEqual([]);
		const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'zs-empty-'));
		const d = new DatabaseSync(path.join(dir, 'fixture-run.db'));
		createMessagesTable(d);
		insertRaw(d, 'worker', JSON.stringify({ type: 'message_end', role: 'assistant' }), T0);
		d.close();
		expect(extractPiSessions('fixture-run', { zeroshotDir: dir })).toEqual([]);
		fs.rmSync(dir, { recursive: true, force: true });
	});
});

describe('pickPiSession', () => {
	it('prefers the worker and, across retries, its LAST session', () => {
		const refs = [
			{ id: 'a', sender: 'worker', at: 1 },
			{ id: 'b', sender: 'validator', at: 2 },
			{ id: 'c', sender: 'worker', at: 3 }
		];
		expect(pickPiSession(refs)?.id).toBe('c');
		expect(pickPiSession([refs[1]])?.id).toBe('b');
		expect(pickPiSession([])).toBeNull();
	});
});

describe('findSessionFile', () => {
	it('locates the session file in pi per-folder store by id, and refuses traversal', () => {
		const agentDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pi-agent-'));
		const folder = path.join(agentDir, 'sessions', '--E--projects-remote-analytics-site--');
		fs.mkdirSync(folder, { recursive: true });
		const file = path.join(folder, `2026-12-15T00-00-00-000Z_${SESSION_A}.jsonl`);
		fs.writeFileSync(file, '{"type":"session"}\n');

		expect(findSessionFile(SESSION_A, { piAgentDir: agentDir })).toBe(file);
		expect(findSessionFile('../escape', { piAgentDir: agentDir })).toBeNull();
		expect(findSessionFile('01fffffff-not-there', { piAgentDir: agentDir })).toBeNull();
		fs.rmSync(agentDir, { recursive: true, force: true });
	});
});

describe('runTerminalResponse', () => {
	it('resolves the worker session, prefers the file over the bare id, and spawns with that ref', () => {
		const zeroshotDir = fs.mkdtempSync(path.join(os.tmpdir(), 'zs-run-'));
		const piAgentDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pi-run-'));
		const database = db();
		addRunRow(database, 904, 'term-item-904', 'engine-run-904', null);
		const d = new DatabaseSync(path.join(zeroshotDir, 'engine-run-904.db'));
		createMessagesTable(d);
		insertRaw(d, 'validator', JSON.stringify({ type: 'session', version: 3, id: SESSION_B }), T0);
		insertRaw(d, 'worker', JSON.stringify({ type: 'session', version: 3, id: SESSION_A }), T0 + 1);
		d.close();
		const folder = path.join(piAgentDir, 'sessions', '--fixture--');
		fs.mkdirSync(folder, { recursive: true });
		const sessionFile = path.join(folder, `2026-12-15T00-00-00-000Z_${SESSION_A}.jsonl`);
		fs.writeFileSync(sessionFile, '');

		const spawned: Array<{ cwd: string; ref: string }> = [];
		const out = runTerminalResponse(904, database, {
			zeroshotDir,
			piAgentDir,
			spawnTerminalFn: (cwd, ref) => {
				spawned.push({ cwd, ref });
				return 'wt';
			}
		});
		expect(out.status).toBe(200);
		if (out.status === 200) {
			expect(out.body.sessionId).toBe(SESSION_A); // the worker's, not the validator's
			expect(out.body.sessionFile).toBe(sessionFile);
			expect(out.body.launcher).toBe('wt');
			expect(spawned[0].ref).toBe(sessionFile); // the file wins over the bare id
			expect(spawned[0].cwd).toBe(os.homedir()); // no targetProject: home is the honest cwd
		}
		database.prepare('DELETE FROM runs WHERE id = 904').run();
		database.prepare('DELETE FROM work_items WHERE id = 904').run();
		fs.rmSync(zeroshotDir, { recursive: true, force: true });
		fs.rmSync(piAgentDir, { recursive: true, force: true });
	});

	it('answers 409 when the worker session file is not on disk (zeroshot runs --no-session)', () => {
		const zeroshotDir = fs.mkdtempSync(path.join(os.tmpdir(), 'zs-nofile-'));
		const piAgentDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pi-nofile-'));
		const database = db();
		addRunRow(database, 901, 'term-item-901', 'engine-run-901', null);
		const d = new DatabaseSync(path.join(zeroshotDir, 'engine-run-901.db'));
		createMessagesTable(d);
		insertRaw(d, 'worker', JSON.stringify({ type: 'session', version: 3, id: SESSION_A }), T0);
		d.close();

		const out = runTerminalResponse(901, database, { zeroshotDir, piAgentDir });
		expect(out.status).toBe(409);
		if (out.status === 409) expect(out.body.error).toContain('--no-session');
		database.prepare('DELETE FROM runs WHERE id = 901').run();
		database.prepare('DELETE FROM work_items WHERE id = 901').run();
		fs.rmSync(zeroshotDir, { recursive: true, force: true });
		fs.rmSync(piAgentDir, { recursive: true, force: true });
	});

	it('answers 404 for an unknown row and 409 when the run never reached the engine', () => {
		expect(runTerminalResponse(999999).status).toBe(404);
		const database = db();
		addRunRow(database, 902, 'term-item-902', null, null);
		const out = runTerminalResponse(902, database);
		expect(out.status).toBe(409);
		if (out.status === 409) expect(out.body.error).toContain('never reached the engine');
		database.prepare('DELETE FROM runs WHERE id = 902').run();
		database.prepare('DELETE FROM work_items WHERE id = 902').run();
	});

	it('turns a launcher failure into a 400 that names the reason', () => {
		const zeroshotDir = fs.mkdtempSync(path.join(os.tmpdir(), 'zs-fail-'));
		const database = db();
		addRunRow(database, 903, 'term-item-903', 'engine-run-903', null);
		const d = new DatabaseSync(path.join(zeroshotDir, 'engine-run-903.db'));
		createMessagesTable(d);
		insertRaw(d, 'worker', JSON.stringify({ type: 'session', version: 3, id: SESSION_A }), T0);
		d.close();
		const piAgentDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pi-fail-'));
		const folder = path.join(piAgentDir, 'sessions', '--fixture--');
		fs.mkdirSync(folder, { recursive: true });
		fs.writeFileSync(path.join(folder, `2026-12-15T00-00-00-000Z_${SESSION_A}.jsonl`), '');
		const out = runTerminalResponse(903, database, {
			zeroshotDir,
			piAgentDir,
			spawnTerminalFn: () => {
				throw new Error('no terminal launcher found');
			}
		});
		expect(out.status).toBe(400);
		if (out.status === 400) expect(out.body.error).toContain('no terminal launcher');
		database.prepare('DELETE FROM runs WHERE id = 903').run();
		database.prepare('DELETE FROM work_items WHERE id = 903').run();
		fs.rmSync(zeroshotDir, { recursive: true, force: true });
		fs.rmSync(piAgentDir, { recursive: true, force: true });
	});
});

// ——— pi-engine runs: the receipt names the worker's real pi session ———
// A run that executed on the embedded pi engine settles with receipt { engine: 'pi', sessionId,
// sessionFile }; the terminal resolves the session from that receipt and never touches the
// zeroshot ledger (a pi run has none). The fixture rows carry runId NULL + the receipt.

function addPiRunRow(
	d: DatabaseSync,
	id: number,
	publicId: string,
	receipt: unknown,
	targetProject: string | null = null
): void {
	d.prepare(
		'INSERT INTO work_items (id, publicId, title, spec, status, createdAt, updatedAt, targetProject) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
	).run(id, publicId, `item ${id}`, 'spec', 'done', '2026-12-15T01:00:00.000Z', '2026-12-15T01:00:00.000Z', targetProject);
	d.prepare(
		'INSERT INTO runs (id, workItemId, runId, status, receipt, startedAt, finishedAt) VALUES (?, ?, NULL, ?, ?, ?, ?)'
	).run(id, id, 'done', JSON.stringify(receipt), '2026-12-15T01:00:00.000Z', '2026-12-15T01:05:00.000Z');
}

function cleanupRunRows(d: DatabaseSync, id: number): void {
	d.prepare('DELETE FROM runs WHERE id = ?').run(id);
	d.prepare('DELETE FROM work_items WHERE id = ?').run(id);
}

describe('runTerminalResponse — pi-engine runs', () => {
	it('spawns the terminal for the session file the receipt names, no zeroshot ledger involved', () => {
		const store = fs.mkdtempSync(path.join(os.tmpdir(), 'pi-store-'));
		const folder = path.join(store, 'sessions', '--fixture--');
		fs.mkdirSync(folder, { recursive: true });
		const sessionFile = path.join(folder, `2026-12-15T00-00-00-000Z_${SESSION_A}.jsonl`);
		fs.writeFileSync(sessionFile, '');

		const database = db();
		addPiRunRow(database, 910, 'pi-item-910', { engine: 'pi', sessionId: SESSION_A, sessionFile });
		const spawned: Array<{ cwd: string; ref: string }> = [];
		const out = runTerminalResponse(910, database, {
			spawnTerminalFn: (cwd, ref) => {
				spawned.push({ cwd, ref });
				return 'wt';
			}
		});
		expect(out.status).toBe(200);
		if (out.status === 200) {
			expect(out.body.sessionId).toBe(SESSION_A);
			expect(out.body.sessionFile).toBe(sessionFile);
			expect(out.body.launcher).toBe('wt');
			expect(spawned[0].ref).toBe(sessionFile);
		}
		cleanupRunRows(database, 910);
		fs.rmSync(store, { recursive: true, force: true });
	});

	it('falls back to pi per-folder store by the receipt session id when the recorded file is gone', () => {
		const agentDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pi-agent2-'));
		const folder = path.join(agentDir, 'sessions', '--fixture--');
		fs.mkdirSync(folder, { recursive: true });
		const sessionFile = path.join(folder, `2026-12-15T00-00-00-000Z_${SESSION_A}.jsonl`);
		fs.writeFileSync(sessionFile, '');

		const database = db();
		addPiRunRow(database, 911, 'pi-item-911', {
			engine: 'pi',
			sessionId: SESSION_A,
			sessionFile: path.join(os.tmpdir(), 'deleted-store', 'gone.jsonl')
		});
		const out = runTerminalResponse(911, database, {
			piAgentDir: agentDir,
			spawnTerminalFn: () => 'wt'
		});
		expect(out.status).toBe(200);
		if (out.status === 200) expect(out.body.sessionFile).toBe(sessionFile);
		cleanupRunRows(database, 911);
		fs.rmSync(agentDir, { recursive: true, force: true });
	});

	it('answers 409 when the pi transcript is gone entirely', () => {
		const database = db();
		addPiRunRow(database, 912, 'pi-item-912', {
			engine: 'pi',
			sessionId: SESSION_A,
			sessionFile: path.join(os.tmpdir(), 'deleted-store', 'also-gone.jsonl')
		});
		const out = runTerminalResponse(912, database, { piAgentDir: os.tmpdir() });
		expect(out.status).toBe(409);
		if (out.status === 409) expect(out.body.error).toContain('session file is gone');
		cleanupRunRows(database, 912);
	});
});
