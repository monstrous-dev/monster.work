import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { db } from '$lib/server/db';
import { env } from '$lib/server/env';
import { piRunLogPath } from '$lib/server/run-support';
import { getRun } from '$lib/server/workitems';

// ——— Per-run log tail (GET /api/runs/[id]/logs?tail=N) ———
// The runs ledger stores only the receipt; the durable record of what a run's workers actually
// did is zeroshot's own per-run message ledger at ~/.zeroshot/<runId>.db (the same records the
// Chief's run_logs tool reports on). This module resolves a run row -> zeroshot runId -> that
// ledger, boils the message stream down to one line per worker action (tool calls and results;
// token deltas and thinking noise are skipped), and returns the last N lines. When the ledger is
// gone (old runs, manual cleanup), a plain-text log artifact at ~/.zeroshot/<runId>.log is read
// instead. Reading is read-only and never spawns the CLI: diagnosing a failed run must not need
// a model call, and a read-only SQLite open cannot contend with a live cluster.

/** ?tail default (AC2) and hard ceiling — tail=1000000 must not become a memory dump. */
export const DEFAULT_TAIL = 60;
export const MAX_TAIL = 500;

/** The endpoint's body: the last lines of the run's worker output, oldest first. */
export interface RunLogTail {
	lines: string[];
	truncated: boolean;
}

/** Every response the log route can give, decided without touching SvelteKit (unit-testable). */
export type RunLogResponse = { status: 200; body: RunLogTail } | { status: 400 | 404 | 409; body: { error: string } };

/** ?tail=N: absent -> DEFAULT_TAIL; a positive integer -> clamped to [1, MAX_TAIL]; anything else -> null (400). */
export function parseTailParam(raw: string | null): number | null {
	if (raw === null || raw === '') return DEFAULT_TAIL;
	if (!/^\d+$/.test(raw)) return null;
	const n = Number(raw);
	if (n < 1) return null;
	return Math.min(n, MAX_TAIL);
}

/**
 * The last `tail` lines of a run's log, resolved from the run ROW (the ledger's runs.id):
 * 404 when the row is unknown (AC3) or its records are gone, 409 when it never reached the
 * engine (no engine record), 400 for a malformed tail,
 * 200 with { lines, truncated } otherwise.
 */
export function runLogTailResponse(
	runRowId: number,
	tailParam: string | null,
	database: DatabaseSync = db(),
	zeroshotDir?: string,
	itemsDir?: string
): RunLogResponse {
	if (!Number.isInteger(runRowId)) return { status: 404, body: { error: 'no such run' } };
	const run = getRun(runRowId, database);
	if (!run) return { status: 404, body: { error: 'no such run' } };
	const tail = parseTailParam(tailParam);
	if (tail === null) return { status: 400, body: { error: `tail must be a positive integer (1-${MAX_TAIL})` } };
	// Engine 'pi': the durable pi log beside the spec (appendPiRunLog's file). Read before the
	// zeroshot branch — pi runs have no zeroshot run id, and their tail is the log file itself.
	const owner = database
		.prepare('SELECT w.publicId AS publicId FROM runs r JOIN work_items w ON w.id = r.workItemId WHERE r.id = ?')
		.get(runRowId) as { publicId?: string } | undefined;
	if (owner?.publicId) {
		const piLines = readArtifactLines(piRunLogPath(itemsDir ?? env.itemsDir, String(owner.publicId), runRowId));
		if (piLines) return { status: 200, body: tailLines(piLines, tail) };
	}
	if (!run.runId) {
		return { status: 409, body: { error: 'this run has no engine record to read logs from' } };
	}
	const result = readRunLogTail(run.runId, tail, zeroshotDir ? { zeroshotDir } : {});
	if (!result) return { status: 404, body: { error: `no log found for zeroshot run ${run.runId}` } };
	return { status: 200, body: result };
}

/**
 * Resolve a zeroshot run id to its records and return the last `tail` lines:
 * the per-run message ledger (~/.zeroshot/<runId>.db) first, the stored plain-text log artifact
 * (~/.zeroshot/<runId>.log) when the ledger is missing or unreadable, null when neither exists.
 * Never throws; a runId that cannot name a file (path separators, '..') is simply not found.
 */
export function readRunLogTail(runId: string, tail: number, opts: { zeroshotDir?: string } = {}): RunLogTail | null {
	if (!/^[^/\\]+$/.test(runId) || runId.includes('..')) return null;
	const dir = opts.zeroshotDir ?? path.join(os.homedir(), '.zeroshot');
	const ledger = readLedgerLines(path.join(dir, `${runId}.db`));
	if (ledger) return tailLines(ledger, tail);
	const artifact = readArtifactLines(path.join(dir, `${runId}.log`));
	if (artifact) return tailLines(artifact, tail);
	return null;
}

/** Keep the last `tail` lines and say whether anything was cut (AC2). */
export function tailLines(lines: string[], tail: number): RunLogTail {
	if (lines.length <= tail) return { lines, truncated: false };
	return { lines: lines.slice(-tail), truncated: true };
}

function readLedgerLines(dbPath: string): string[] | null {
	if (!isFile(dbPath)) return null;
	try {
		// Read-only open: a live cluster keeps writing; a reader never contends with it.
		const d = new DatabaseSync(dbPath, { readOnly: true });
		try {
			const rows = d
				.prepare('SELECT timestamp, topic, sender, content_text, content_data FROM messages ORDER BY timestamp, rowid')
				.all() as unknown as LedgerRow[];
			return rows.flatMap(formatLedgerRow).filter((line): line is string => line !== null);
		} finally {
			d.close();
		}
	} catch {
		return null; // unreadable/corrupt ledger — the artifact fallback (or null) decides
	}
}

interface LedgerRow {
	timestamp: number;
	topic: string;
	sender: string;
	content_text: string | null;
	content_data: string | null;
}

function readArtifactLines(logPath: string): string[] | null {
	if (!isFile(logPath)) return null;
	try {
		const text = fs.readFileSync(logPath, 'utf8');
		const lines = text.split(/\r?\n/);
		while (lines.length > 0 && lines.at(-1) === '') lines.pop(); // the trailing newline is not a line
		return lines;
	} catch {
		return null;
	}
}

function isFile(p: string): boolean {
	try {
		return fs.statSync(p).isFile();
	} catch {
		return false;
	}
}

const CLIP = 160; // one log line, screen-sized
const TEXT_CLIP = 200; // lifecycle/issue messages carry prose; a clipped glimpse is enough

/** UTC clock of the message (ISO, so a fixture test is timezone-proof): 'HH:MM:SS'. */
function clock(ms: number): string {
	return new Date(ms).toISOString().slice(11, 19);
}

/** Collapse prose to one line and clip: a log tail, not a transcript. */
function flattenClip(text: string, max: number): string {
	const one = text.replace(/\s+/g, ' ').trim();
	return one.length > max ? `${one.slice(0, max)}...` : one;
}

/**
 * One ledger message -> zero, one or a few log lines. AGENT_OUTPUT rows carry the worker's raw
 * provider event stream (JSON per line): only tool executions say anything a human can act on —
 * thinking/token deltas are skipped. Everything else (lifecycle, issue, snapshot) is prose.
 */
function formatLedgerRow(row: LedgerRow): string[] {
	const when = clock(row.timestamp);
	if (row.topic === 'AGENT_OUTPUT' && row.content_data) {
		return formatAgentOutput(when, row.sender, row.content_data);
	}
	const text = row.content_text ?? '';
	if (!text) return [];
	return [`${when} ${row.sender} | ${flattenClip(text, TEXT_CLIP)}`];
}

/** The AGENT_OUTPUT stream: {type:'json', line:'<provider event JSON>'} rows, one per event. */
function formatAgentOutput(when: string, sender: string, contentData: string): string[] {
	let event: AgentOutputEvent | null = null;
	try {
		const parsed = JSON.parse(contentData) as { type?: string; line?: string; text?: string };
		if (parsed.type === 'text' && parsed.text) {
			return [`${when} ${sender} | ${flattenClip(parsed.text, CLIP)}`];
		}
		if (parsed.type !== 'json' || typeof parsed.line !== 'string' || !parsed.line.startsWith('{')) {
			return [];
		}
		event = JSON.parse(parsed.line) as AgentOutputEvent;
	} catch {
		return []; // a torn/dropped stream line is noise, not a log entry
	}
	if (event.type === 'tool_execution_start') {
		return [`${when} ${sender} | ▶ ${event.toolName}: ${briefArgs(event.toolName, event.args)}`];
	}
	if (event.type === 'tool_execution_end') {
		const mark = event.isError === true ? '✗' : '✓';
		return [`${when} ${sender} | ${mark} ${event.toolName}: ${resultGlimpse(event.result)}`];
	}
	return []; // message_update deltas, usage, turn bookkeeping — no human value in a tail
}

interface AgentOutputEvent {
	type: string;
	toolName?: string;
	args?: Record<string, unknown>;
	isError?: boolean;
	result?: { content?: Array<{ type: string; text?: string }> } | null;
}

/** The one argument that says what the tool was asked to do (the CLI's formatter, boiled down). */
function briefArgs(toolName: string | undefined, args: Record<string, unknown> | undefined): string {
	if (!args) return '';
	const tool = (toolName ?? '').toLowerCase(); // pi's event tool names are lowercase (bash, read, todo, ...)
	const mapped =
		tool === 'bash'
			? args.command
			: tool === 'write'
				? args.file_path
					? `→ ${args.file_path}`
					: undefined
				: tool === 'todo'
					? todoSummary(args.todos)
					: undefined;
	// a tool whose signature the brief misses (todo's create takes a title, not todos) still shows something
	const value =
		mapped === undefined || mapped === ''
			? (args.file_path ?? args.pattern ?? args.query ?? args.url ?? args.description ?? firstValue(args))
			: mapped;
	return flattenClip(String(value ?? ''), CLIP);
}

function firstValue(args: Record<string, unknown>): unknown {
	return args[Object.keys(args)[0] ?? ''];
}

function todoSummary(todos: unknown): string {
	return Array.isArray(todos) ? `${todos.length} todos` : '';
}

/** First line of a tool result, clipped — enough to see whether it worked and why not. */
function resultGlimpse(result: { content?: Array<{ type: string; text?: string }> } | null | undefined): string {
	const text = (result?.content ?? [])
		.filter((b) => !!b && b.type === 'text' && typeof b.text === 'string')
		.map((b) => b.text as string)
		.join('\n')
		.split('\n')
		.find((line) => line.trim() !== '');
	return text ? flattenClip(text, CLIP) : 'done';
}
