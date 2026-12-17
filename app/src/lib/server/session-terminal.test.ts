import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { db } from '$lib/server/db';
import { extractPiSessions, findSessionFile, pickPiSession } from './session-terminal';

// ——— Run session resolution (2026-12-15; terminal spawn removed 2026-12-17) ———
// Chat resolves run row -> zeroshot ledger -> the worker's pi session id (raw "type":"session"
// events) -> the session file in pi's per-folder store, then forks or seeds from it. These tests
// pin the resolution chain with fixture ledgers and stores. Sessions open in-app only.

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
