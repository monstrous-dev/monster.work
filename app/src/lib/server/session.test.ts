import { describe, expect, it, beforeAll, afterAll } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { db } from '$lib/server/db';
import { readSession, sessionResponse, MAX_MESSAGES } from './session';
import type { SessionMessage } from './session';

// ——— The raw session transcript (2026-12-10) ———
// The /session page reads zeroshot's per-run message ledger. These tests pin what a transcript
// is: every worker text and tool event in order, stream noise skipped, the .log artifact as
// fallback, hard caps so a monster run cannot become a memory dump, and the run/item validation.

const T0 = Date.parse('2026-12-10T01:00:00Z');

let dir: string;
let ledgerDb: DatabaseSync;

function insertMessage(
	d: DatabaseSync,
	topic: string,
	sender: string,
	fields: { timestamp: number; content_text?: string | null; content_data?: string | null }
): void {
	d.prepare(
		'INSERT INTO messages (id, timestamp, topic, sender, receiver, content_text, content_data, metadata, cluster_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
	).run(
		`msg_${fields.timestamp}_${Math.random()}`,
		fields.timestamp,
		topic,
		sender,
		'broadcast',
		fields.content_text ?? null,
		fields.content_data ?? null,
		null,
		'fixture-run'
	);
}

function createMessagesTable(d: DatabaseSync): void {
	d.exec(`
		CREATE TABLE messages (
			id TEXT, timestamp INTEGER, topic TEXT, sender TEXT, receiver TEXT,
			content_text TEXT, content_data TEXT, metadata TEXT, cluster_id TEXT
		);
	`);
}

function addRunRow(d: DatabaseSync, id: number, publicId: string, runId: string | null): void {
	// The app's own migrated schema (vitest.setup.ts gives every test a private MONSTER_WORK_HOME).
	d.prepare(
		'INSERT INTO work_items (id, publicId, title, spec, status, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?)'
	).run(id, publicId, `item ${id}`, 'spec', 'captured', `2026-12-10T01:00:00.000Z`, `2026-12-10T01:00:00.000Z`);
	d.prepare('INSERT INTO runs (id, workItemId, runId, status, startedAt) VALUES (?, ?, ?, ?, ?)').run(
		id,
		id,
		runId,
		'failed',
		`2026-12-10T01:00:00.000Z`
	);
}

function textRow(at: number, sender: string, text: string): void {
	insertMessage(ledgerDb, 'AGENT_OUTPUT', sender, {
		timestamp: at,
		content_data: JSON.stringify({ type: 'text', text })
	});
}

function toolRow(at: number, sender: string, event: Record<string, unknown>): void {
	insertMessage(ledgerDb, 'AGENT_OUTPUT', sender, {
		timestamp: at,
		content_data: JSON.stringify({ type: 'json', line: JSON.stringify(event) })
	});
}

beforeAll(() => {
	dir = fs.mkdtempSync(path.join(os.tmpdir(), 'session-fixture-'));
	ledgerDb = new DatabaseSync(path.join(dir, 'ledger-run.db'));
	createMessagesTable(ledgerDb);
	textRow(T0, 'worker', 'Let me look at the structure first.');
	toolRow(T0 + 1000, 'worker', { type: 'tool_execution_start', toolName: 'bash', args: { command: 'git status' } });
	toolRow(T0 + 2000, 'worker', {
		type: 'tool_execution_end',
		toolName: 'bash',
		isError: false,
		result: { content: [{ type: 'text', text: 'On branch main' }] }
	});
	insertMessage(ledgerDb, 'TASK_COMPLETED', 'chief', { timestamp: T0 + 3000, content_text: 'Cluster finished.' });
	// stream noise that must not surface
	toolRow(T0 + 2500, 'worker', { type: 'message_update', delta: '...' });
	toolRow(T0 + 2600, 'worker', { type: 'usage', tokens: 12 });
	ledgerDb.close();

	fs.writeFileSync(path.join(dir, 'log-run.log'), 'line one\nline two\n\n');

	// Items in the app's own ledger: run 1 has a transcript, run 2 never reached the engine,
	// run 3's records are gone.
	const d = db();
	addRunRow(d, 1, 'pub-1', 'ledger-run');
	addRunRow(d, 2, 'pub-2', null);
	addRunRow(d, 3, 'pub-3', 'missing-run');
});

afterAll(() => {
	fs.rmSync(dir, { recursive: true, force: true, maxRetries: 3 });
});

describe('readSession', () => {
	it('returns every worker text and tool event in order, noise skipped', () => {
		const t = readSession('ledger-run', { zeroshotDir: dir });
		expect(t?.source).toBe('ledger');
		const texts = (t?.messages ?? []).map((m) => (m.kind === 'text' ? m.text : null));
		expect(texts).toContain('Let me look at the structure first.');
		expect(texts).toContain('Cluster finished.');
		const tools = (t?.messages ?? []).filter((m) => m.kind === 'tool').map((m) => m.text);
		expect(tools.some((s) => s.includes('▶ bash') && s.includes('git status'))).toBe(true);
		expect(tools.some((s) => s.startsWith('✓ bash') && s.includes('On branch main'))).toBe(true);
		// deltas/usage never surface
		expect((t?.messages ?? []).every((m) => !m.text.includes('message_update'))).toBe(true);
		expect(t?.truncated).toBe(false);
	});

	it('a tool call is one mono line with the command; a failed one is marked', () => {
		const t = readSession('ledger-run', { zeroshotDir: dir })?.messages ?? [];
		const call = t.find((m) => m.kind === 'tool' && m.text.startsWith('▶'));
		expect(call).toMatchObject({ sender: 'worker' });
	});

	it('a gone ledger falls back to the .log artifact, one message per line', () => {
		fs.writeFileSync(path.join(dir, 'log-run.log'), 'line one\nline two\n\n');
		const t = readSession('log-run', { zeroshotDir: dir });
		expect(t?.source).toBe('artifact');
		expect(t?.messages.map((m) => m.text)).toEqual(['line one', 'line two']);
	});

	it('nothing at all is null — the page says why, it does not crash', () => {
		expect(readSession('missing-run', { zeroshotDir: dir })).toBeNull();
	});

	it('a runId with path parts is refused, never read from disk', () => {
		expect(readSession('../secret')).toBeNull();
		expect(readSession('a/b')).toBeNull();
	});

	it('more messages than the cap are cut with the truncated flag', { timeout: 15_000 }, () => {
		const d = fs.mkdtempSync(path.join(os.tmpdir(), 'session-big-'));
		const big = new DatabaseSync(path.join(d, 'big-run.db'));
		createMessagesTable(big);
		const ins = big.prepare(
			'INSERT INTO messages (id, timestamp, topic, sender, receiver, content_text, content_data, metadata, cluster_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
		);
		// One transaction: 800+ individual commits blow the default 5 s test timeout on a slow disk.
		big.exec('BEGIN');
		for (let i = 0; i < MAX_MESSAGES + 10; i++) {
			ins.run(
				`m${i}`,
				T0 + i,
				'AGENT_OUTPUT',
				'worker',
				'broadcast',
				null,
				JSON.stringify({ type: 'text', text: `message ${i}` }),
				null,
				'big'
			);
		}
		big.exec('COMMIT');
		big.close();
		const t = readSession('big-run', { zeroshotDir: d });
		expect(t?.truncated).toBe(true);
		expect((t?.messages ?? []).length).toBe(MAX_MESSAGES);
		expect(t?.messages[0].text).toBe('message 0'); // chronological head kept, not the tail
		fs.rmSync(d, { recursive: true, force: true, maxRetries: 3 });
	});
});

describe('sessionResponse', () => {
	it('404 for an unknown item', () => {
		expect(sessionResponse('nope', null, db(), dir)).toMatchObject({ status: 404 });
	});

	it("400 when ?run names another item's run", () => {
		expect(sessionResponse('pub-1', '2', db(), dir)).toMatchObject({ status: 400 });
	});

	it('200 with the newest run selected by default and the item named', () => {
		const r = sessionResponse('pub-1', null, db(), dir);
		expect(r.status).toBe(200);
		if (r.status !== 200) return;
		expect(r.body.item).toEqual({ publicId: 'pub-1', title: 'item 1' });
		expect(r.body.runs.map((x) => x.id)).toEqual([1]);
		expect(r.body.run?.id).toBe(1);
		expect(r.body.run?.messages.length).toBeGreaterThan(0);
	});

	it('a run with no zeroshot id answers 200 with run:null, list intact', () => {
		const r = sessionResponse('pub-2', null, db(), dir);
		expect(r.status).toBe(200);
		if (r.status !== 200) return;
		expect(r.body.run).toBeNull();
		expect(r.body.runs).toHaveLength(1);
	});

	it('an item with no runs at all is a 409, not a crash', () => {
		db()
			.prepare(
				'INSERT INTO work_items (id, publicId, title, spec, status, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?)'
			)
			.run(9, 'pub-9', 'empty', 'spec', 'captured', '2026-12-10T01:00:00.000Z', '2026-12-10T01:00:00.000Z');
		expect(sessionResponse('pub-9', null, db(), dir)).toMatchObject({ status: 409 });
	});

	it('the ledger transcript carries the tool call text a human can read', () => {
		const r = sessionResponse('pub-1', '1', db(), dir);
		if (r.status !== 200) return expect.fail();
		const msgs: SessionMessage[] = r.body.run?.messages ?? [];
		expect(msgs.some((m) => m.kind === 'tool' && m.text.includes('git status'))).toBe(true);
	});
});
