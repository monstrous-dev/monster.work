import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { DatabaseSync } from 'node:sqlite';
import {
	DEFAULT_TAIL,
	MAX_TAIL,
	parseTailParam,
	readRunLogTail,
	runLogTailResponse,
	tailLines
} from '$lib/server/run-logs';
import { freshDb } from '$lib/server/testing';

// ——— Per-run log tail ———
// The endpoint's whole brain lives in run-logs.ts, so these tests drive it exactly as the route
// does: a run row in a fresh in-memory ledger, and a fixture zeroshot dir holding the per-run
// message ledger db (~/.zeroshot/<runId>.db, zeroshot v7's schema) or a plain-text log artifact.

let dir: string;
let ledgerDb: DatabaseSync;

const T0 = Date.parse('2026-12-10T01:00:00Z'); // fixture clock: 01:00:00 UTC
const START = '2026-12-10T01:00:00.000Z';

/** One AGENT_OUTPUT row's content_data: {type:'json', line:'<provider event JSON>'}. */
function agentOutput(event: Record<string, unknown>): string {
	return JSON.stringify({ type: 'json', line: JSON.stringify(event) });
}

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

/** The ledger table exactly as zeroshot v7 creates it (ground truth: a live ~/.zeroshot/*.db). */
function createMessagesTable(d: DatabaseSync): void {
	d.exec(`
		CREATE TABLE messages (
			id TEXT, timestamp INTEGER, topic TEXT, sender TEXT, receiver TEXT,
			content_text TEXT, content_data TEXT, metadata TEXT, cluster_id TEXT
		);
	`);
}

function addRunRow(db: DatabaseSync, id: number, runId: string | null): void {
	db.prepare(
		'INSERT INTO work_items (id, publicId, title, spec, status, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?)'
	).run(id, `WI-${id}`, 'fixture item', 'spec', 'captured', START, START);
	db.prepare('INSERT INTO runs (id, workItemId, runId, status, startedAt) VALUES (?, ?, ?, ?, ?)').run(
		id,
		id,
		runId,
		'running',
		START
	);
}

beforeAll(() => {
	dir = fs.mkdtempSync(path.join(os.tmpdir(), 'run-logs-fixture-'));
	ledgerDb = new DatabaseSync(path.join(dir, 'ledger-run.db'));
	createMessagesTable(ledgerDb);
	// A run worth reading: lifecycle prose, a tool call, its result, plus stream noise that must not surface.
	insertMessage(ledgerDb, 'AGENT_LIFECYCLE', 'worker', { timestamp: T0, content_text: 'worker: STARTED' });
	insertMessage(ledgerDb, 'AGENT_OUTPUT', 'worker', {
		timestamp: T0 + 1000,
		content_data: agentOutput({
			type: 'tool_execution_start',
			toolCallId: 'c1',
			toolName: 'bash',
			args: { command: 'npm test' }
		})
	});
	insertMessage(ledgerDb, 'AGENT_OUTPUT', 'worker', {
		timestamp: T0 + 2000,
		content_data: agentOutput({
			type: 'message_update',
			usage: {},
			assistantMessageEvent: { type: 'thinking_delta', delta: 'thinking out loud' }
		})
	});
	insertMessage(ledgerDb, 'AGENT_OUTPUT', 'worker', {
		timestamp: T0 + 3000,
		content_data: agentOutput({
			type: 'tool_execution_end',
			toolCallId: 'c1',
			toolName: 'bash',
			result: { content: [{ type: 'text', text: '42 passing\n0 failing' }] }
		})
	});
	insertMessage(ledgerDb, 'ISSUE_OPENED', 'system', {
		timestamp: T0 + 4000,
		content_text: '# Fix the thing\n\nIt is broken.\n'
	});
	ledgerDb.close();

	fs.writeFileSync(path.join(dir, 'artifact-run.log'), 'first line\nsecond line\nthird line\nfourth line\n', 'utf8');
});

afterAll(() => {
	fs.rmSync(dir, { recursive: true, force: true, maxRetries: 3 });
});

describe('parseTailParam', () => {
	it('absent or empty tail reads as the default 60 (AC2)', () => {
		expect(parseTailParam(null)).toBe(DEFAULT_TAIL);
		expect(parseTailParam('')).toBe(DEFAULT_TAIL);
		expect(DEFAULT_TAIL).toBe(60);
	});

	it('a positive integer passes, clamped to the ceiling', () => {
		expect(parseTailParam('1')).toBe(1);
		expect(parseTailParam('30')).toBe(30);
		expect(parseTailParam(String(MAX_TAIL + 5000))).toBe(MAX_TAIL);
	});

	it('junk tails are rejected (400, not silently ignored)', () => {
		expect(parseTailParam('0')).toBeNull();
		expect(parseTailParam('-5')).toBeNull();
		expect(parseTailParam('abc')).toBeNull();
		expect(parseTailParam('3.5')).toBeNull();
		expect(parseTailParam('60; rm -rf /')).toBeNull();
	});
});

describe('tailLines', () => {
	it('returns everything when it fits, truncated=false', () => {
		expect(tailLines(['a', 'b'], 5)).toEqual({ lines: ['a', 'b'], truncated: false });
		expect(tailLines([], 5)).toEqual({ lines: [], truncated: false });
	});

	it('keeps the LAST tail lines and flags truncation (AC2)', () => {
		expect(tailLines(['l1', 'l2', 'l3', 'l4'], 2)).toEqual({ lines: ['l3', 'l4'], truncated: true });
	});
});

describe('readRunLogTail — the message ledger db', () => {
	it('formats the ledger chronologically: prose, tool call, result; stream noise skipped (AC1)', () => {
		const r = readRunLogTail('ledger-run', 60, { zeroshotDir: dir });
		expect(r).not.toBeNull();
		expect(r!.truncated).toBe(false);
		expect(r!.lines).toEqual([
			`01:00:00 worker | worker: STARTED`,
			`01:00:01 worker | ▶ bash: npm test`,
			`01:00:03 worker | ✓ bash: 42 passing`,
			`01:00:04 system | # Fix the thing It is broken.`
		]);
	});

	it('a failed tool result is marked ✗', () => {
		const d = new DatabaseSync(path.join(dir, 'failing-run.db'));
		createMessagesTable(d);
		insertMessage(d, 'AGENT_OUTPUT', 'worker', {
			timestamp: T0,
			content_data: agentOutput({
				type: 'tool_execution_end',
				toolCallId: 'c9',
				toolName: 'bash',
				isError: true,
				result: { content: [{ type: 'text', text: 'npm ERR! missing script' }] }
			})
		});
		d.close();
		expect(readRunLogTail('failing-run', 10, { zeroshotDir: dir })!.lines).toEqual([
			`01:00:00 worker | ✗ bash: npm ERR! missing script`
		]);
	});

	it('briefs the argument a human needs per tool', () => {
		const d = new DatabaseSync(path.join(dir, 'tools-run.db'));
		createMessagesTable(d);
		const start = (toolName: string, args: Record<string, unknown>) =>
			insertMessage(d, 'AGENT_OUTPUT', 'worker', {
				timestamp: T0,
				content_data: agentOutput({ type: 'tool_execution_start', toolName, args })
			});
		start('read', { file_path: 'src/lib/server/db.ts' });
		start('write', { file_path: 'src/out.ts', content: 'big' });
		start('grep', { pattern: 'runId' });
		start('todo', { todos: [{ status: 'open' }, { status: 'open' }] });
		start('custom', { first: 'whatever' });
		start('bash', { command: `x`.repeat(500) });
		d.close();
		const lines = readRunLogTail('tools-run', 10, { zeroshotDir: dir })!.lines;
		expect(lines).toEqual([
			`01:00:00 worker | ▶ read: src/lib/server/db.ts`,
			`01:00:00 worker | ▶ write: → src/out.ts`,
			`01:00:00 worker | ▶ grep: runId`,
			`01:00:00 worker | ▶ todo: 2 todos`,
			`01:00:00 worker | ▶ custom: whatever`,
			expect.stringMatching(/^01:00:00 worker \| ▶ bash: x{160}\.\.\.$/)
		]);
	});

	it('an empty ledger is a valid empty log, not a 404', () => {
		const d = new DatabaseSync(path.join(dir, 'empty-run.db'));
		createMessagesTable(d);
		d.close();
		expect(readRunLogTail('empty-run', 10, { zeroshotDir: dir })).toEqual({ lines: [], truncated: false });
	});

	it('more messages than tail: only the last N survive, truncated=true', () => {
		const d = new DatabaseSync(path.join(dir, 'long-run.db'));
		createMessagesTable(d);
		for (let i = 0; i < 10; i++) {
			insertMessage(d, 'AGENT_LIFECYCLE', 'worker', { timestamp: T0 + i * 1000, content_text: `event ${i}` });
		}
		d.close();
		const r = readRunLogTail('long-run', 3, { zeroshotDir: dir })!;
		expect(r.truncated).toBe(true);
		expect(r.lines).toEqual([`01:00:07 worker | event 7`, `01:00:08 worker | event 8`, `01:00:09 worker | event 9`]);
	});
});

describe('readRunLogTail — the stored log artifact fallback', () => {
	it('a plain-text <runId>.log is read line by line (AC1)', () => {
		const r = readRunLogTail('artifact-run', 2, { zeroshotDir: dir })!;
		expect(r).toEqual({ lines: ['third line', 'fourth line'], truncated: true });
	});

	it('the ledger db wins when both exist (AC1: db, or the artifact)', () => {
		fs.writeFileSync(path.join(dir, 'ledger-run.log'), 'stale artifact\n', 'utf8');
		const r = readRunLogTail('ledger-run', 60, { zeroshotDir: dir })!;
		expect(r.lines).toContain(`01:00:00 worker | worker: STARTED`);
		expect(r.lines).not.toContain('stale artifact');
	});

	it('an unreadable ledger falls through to the artifact', () => {
		fs.writeFileSync(path.join(dir, 'corrupt-run.db'), 'this is not sqlite', 'utf8');
		fs.writeFileSync(path.join(dir, 'corrupt-run.log'), 'recovered line\n', 'utf8');
		expect(readRunLogTail('corrupt-run', 10, { zeroshotDir: dir })).toEqual({
			lines: ['recovered line'],
			truncated: false
		});
	});
});

describe('readRunLogTail — not found / unsafe', () => {
	it('no db and no artifact: null (the route answers 404) (AC3)', () => {
		expect(readRunLogTail('ghost-run', 10, { zeroshotDir: dir })).toBeNull();
	});

	it('a runId that cannot name a file is refused before touching the fs', () => {
		for (const bad of ['../escape', 'a/b', 'a\\b', 'a..b', '..']) {
			expect(readRunLogTail(bad, 10, { zeroshotDir: dir })).toBeNull();
		}
	});
});

describe('runLogTailResponse — the whole endpoint decision', () => {
	it('a known run row with records: 200 { lines, truncated } (AC1)', () => {
		const app = freshDb();
		addRunRow(app, 7, 'ledger-run');
		const r = runLogTailResponse(7, null, app, dir);
		expect(r.status).toBe(200);
		expect(r.body).toMatchObject({ truncated: false });
		expect((r as { body: { lines: string[] } }).body.lines[0]).toBe(`01:00:00 worker | worker: STARTED`);
	});

	it('an unknown run row: 404 JSON error (AC3)', () => {
		const app = freshDb();
		const r = runLogTailResponse(999, null, app, dir);
		expect(r).toEqual({ status: 404, body: { error: 'no such run' } });
	});

	it('a non-integer row id: 404, never a SQLite bind error', () => {
		const app = freshDb();
		expect(runLogTailResponse(Number.NaN, null, app, dir).status).toBe(404);
	});

	it('a run row that never reached the engine: 409', () => {
		const app = freshDb();
		addRunRow(app, 8, null);
		expect(runLogTailResponse(8, null, app, dir)).toEqual({
			status: 409,
			body: { error: 'this run has no engine record to read logs from' }
		});
	});

	it('a malformed tail: 400 (AC2)', () => {
		const app = freshDb();
		addRunRow(app, 9, 'ledger-run');
		expect(runLogTailResponse(9, 'abc', app, dir)).toEqual({
			status: 400,
			body: { error: `tail must be a positive integer (1-${MAX_TAIL})` }
		});
	});

	it('a known row whose records are gone: 404, run named in the error', () => {
		const app = freshDb();
		addRunRow(app, 10, 'ghost-run');
		const r = runLogTailResponse(10, null, app, dir);
		expect(r).toEqual({ status: 404, body: { error: 'no log found for zeroshot run ghost-run' } });
	});

	it('?tail bounds the 200 body (AC2 through the endpoint)', () => {
		const app = freshDb();
		addRunRow(app, 11, 'artifact-run');
		const r = runLogTailResponse(11, '1', app, dir);
		expect(r).toEqual({ status: 200, body: { lines: ['fourth line'], truncated: true } });
	});
});

describe('runLogTailResponse — engine pi (the durable pi log)', () => {
	it('serves the pi log file tail for a run with no zeroshot run id', () => {
		const app = freshDb();
		addRunRow(app, 21, null);
		const itemsDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pi-logs-'));
		fs.mkdirSync(path.join(itemsDir, 'WI-21'), { recursive: true });
		fs.writeFileSync(
			path.join(itemsDir, 'WI-21', 'run-21.pilog.txt'),
			'[build] model: test-model\n[build] edit src/a.ts\n[review-acceptance] PASS'
		);
		const out = runLogTailResponse(21, '2', app, undefined, itemsDir);
		expect(out.status).toBe(200);
		if (out.status === 200) {
			expect(out.body.lines).toEqual(['[build] edit src/a.ts', '[review-acceptance] PASS']);
			expect(out.body.truncated).toBe(true);
		}
		fs.rmSync(itemsDir, { recursive: true, force: true });
	});

	it('without a pi log file, a pi run (null runId) answers 409 as before', () => {
		const app = freshDb();
		addRunRow(app, 22, null);
		const itemsDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pi-logs-empty-'));
		const out = runLogTailResponse(22, null, app, undefined, itemsDir);
		expect(out.status).toBe(409);
		fs.rmSync(itemsDir, { recursive: true, force: true });
	});
});
