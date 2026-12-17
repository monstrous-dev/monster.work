import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { db } from '$lib/server/db';
import { readSessionTranscript } from '$lib/server/session-store';
import { piSessionFileForRun } from '$lib/server/run-support';
import { getRun, getWorkItemByPublicId, listRunsForItem } from '$lib/server/workitems';

// ——— The raw session transcript (GET /api/session/[publicId]) ———
// The runs ledger keeps the receipt; the durable record of what a run's workers actually said and
// did is zeroshot's per-run message ledger at ~/.zeroshot/<runId>.db (table `messages`). The
// /session page renders that stream as a chat window — raw, in order, nothing boiled down.
// Read-only SQLite open: a live cluster keeps writing, a reader never contends with it, and
// reading a transcript must not need a model call.

/** Hard caps so a monster run cannot become a memory dump: messages kept, and per-message chars. */
export const MAX_MESSAGES = 800;
export const MAX_TEXT = 12_000;

export interface SessionMessage {
	/** Epoch ms of the message (0 when the source has no clock — the .log fallback). */
	at: number;
	sender: string;
	/** `text` is what a worker said; `tool` is a tool call or its result, one mono line. */
	kind: 'text' | 'tool';
	text: string;
}

export interface SessionTranscript {
	/** Where the transcript came from: the message ledger, the .log artifact, the pi session file, or nothing. */
	source: 'ledger' | 'artifact' | 'pi' | null;
	truncated: boolean;
	messages: SessionMessage[];
}

/** One run in the item's run list — light, no receipt. */
export interface SessionRunRow {
	id: number;
	status: string;
	startedAt: string;
	finishedAt: string | null;
	/** False when the run never reached the engine (no zeroshot run id) or its records are gone. */
	hasTranscript: boolean;
}

export interface SessionPageBody {
	item: { publicId: string; title: string };
	runs: SessionRunRow[];
	/** The selected run's transcript; null when the selected run has no zeroshot run id. */
	run: {
		id: number;
		status: string;
		source: 'ledger' | 'artifact' | 'pi' | null;
		truncated: boolean;
		messages: SessionMessage[];
	} | null;
}

export type SessionResponse =
	| { status: 200; body: SessionPageBody }
	| { status: 400 | 404 | 409; body: { error: string } };

interface LedgerRow {
	timestamp: number;
	topic: string;
	sender: string;
	content_text: string | null;
	content_data: string | null;
}

interface AgentEvent {
	type: string;
	toolName?: string;
	args?: Record<string, unknown>;
	isError?: boolean;
	result?: { content?: Array<{ type: string; text?: string }> } | null;
}

function isFile(p: string): boolean {
	try {
		return fs.statSync(p).isFile();
	} catch {
		return false;
	}
}

function clip(text: string, max = MAX_TEXT): string {
	return text.length > max ? `${text.slice(0, max)}…` : text;
}

/** The one argument that says what the tool was asked to do (mirrors run-logs' briefArgs). */
function briefArgs(args: Record<string, unknown> | undefined): string {
	if (!args) return '';
	const command = args.command;
	if (typeof command === 'string') return clip(command, 400);
	const filePath = args.file_path ?? args.path ?? args.notebook_path;
	if (typeof filePath === 'string') return `→ ${filePath}`;
	const s = JSON.stringify(args);
	return s && s !== '{}' ? clip(s, 400) : '';
}

function resultText(result: AgentEvent['result']): string {
	const parts = result?.content ?? [];
	const text = parts
		.filter((c) => c.type === 'text' && c.text)
		.map((c) => c.text as string)
		.join('\n');
	return text ? clip(text, 4_000) : '';
}

/** One ledger message → zero or one transcript entry. Stream noise (deltas, usage, turn
 *  bookkeeping) is skipped — it is not what anyone reads a transcript for. */
function toMessage(row: LedgerRow): SessionMessage | null {
	if (row.topic === 'AGENT_OUTPUT' && row.content_data) {
		try {
			const parsed = JSON.parse(row.content_data) as { type?: string; line?: string; text?: string };
			if (parsed.type === 'text' && parsed.text) {
				return { at: row.timestamp, sender: row.sender, kind: 'text', text: clip(parsed.text) };
			}
			if (parsed.type !== 'json' || typeof parsed.line !== 'string' || !parsed.line.startsWith('{')) return null;
			const event = JSON.parse(parsed.line) as AgentEvent;
			if (event.type === 'tool_execution_start') {
				return {
					at: row.timestamp,
					sender: row.sender,
					kind: 'tool',
					text: `▶ ${event.toolName ?? 'tool'} ${briefArgs(event.args)}`.trimEnd()
				};
			}
			if (event.type === 'tool_execution_end') {
				const mark = event.isError === true ? '✗' : '✓';
				const body = resultText(event.result);
				return {
					at: row.timestamp,
					sender: row.sender,
					kind: 'tool',
					text: `${mark} ${event.toolName ?? 'tool'}${body ? `: ${body}` : ''}`.trimEnd()
				};
			}
			return null; // message_update deltas, usage, turn bookkeeping
		} catch {
			return null; // a torn/dropped stream line is noise, not a transcript entry
		}
	}
	const text = row.content_text ?? '';
	if (!text) return null;
	return { at: row.timestamp, sender: row.sender, kind: 'text', text: clip(text) };
}

/** The zeroshot runId guard — a runId names a file in ~/.zeroshot, so it must be a bare name. */
function safeRunId(runId: string): boolean {
	return /^[^/\\]+$/.test(runId) && !runId.includes('..');
}

/** Read one run's full transcript: the message ledger first, the .log artifact when it is gone. */
export function readSession(runId: string, opts: { zeroshotDir?: string } = {}): SessionTranscript | null {
	if (!safeRunId(runId)) return null;
	const dir = opts.zeroshotDir ?? path.join(os.homedir(), '.zeroshot');

	const ledgerPath = path.join(dir, `${runId}.db`);
	if (isFile(ledgerPath)) {
		try {
			const d = new DatabaseSync(ledgerPath, { readOnly: true });
			try {
				const rows = d
					.prepare('SELECT timestamp, topic, sender, content_text, content_data FROM messages ORDER BY timestamp, rowid')
					.all() as unknown as LedgerRow[];
				const messages = rows.map(toMessage).filter((m): m is SessionMessage => m !== null);
				return {
					source: 'ledger',
					truncated: messages.length > MAX_MESSAGES,
					messages: messages.slice(0, MAX_MESSAGES)
				};
			} finally {
				d.close();
			}
		} catch {
			return null; // unreadable/corrupt ledger
		}
	}

	const artifactPath = path.join(dir, `${runId}.log`);
	if (isFile(artifactPath)) {
		try {
			const lines = fs
				.readFileSync(artifactPath, 'utf8')
				.split(/\r?\n/)
				.filter((l) => l.length > 0);
			return {
				source: 'artifact',
				truncated: lines.length > MAX_MESSAGES,
				messages: lines.slice(0, MAX_MESSAGES).map((line) => ({ at: 0, sender: 'log', kind: 'text' as const, text: line }))
			};
		} catch {
			return null;
		}
	}
	return null;
}

/**
 * The /session page's whole answer, decided without touching SvelteKit (unit-testable):
 * 404 when the item is unknown, 400 when ?run names another item's run, 200 with
 * runs + the selected run's transcript otherwise. A run with no zeroshot id answers 200
 * with run:null — the page can still show the run list and say why there is no transcript.
 */
/** The pi session file a run's receipt names (engine 'pi' only); null for zeroshot runs. */
function piSessionFileOf(runRowId: number, database: DatabaseSync): string | null {
	// A live run's session file comes from the runner's in-flight map; a settled run's from its receipt.
	const live = piSessionFileForRun(runRowId);
	if (live) return live;
	try {
		const r = getRun(runRowId, database);
		const receipt = r?.receipt as { engine?: string; sessionFile?: string | null } | null | undefined;
		if (!r || !receipt || receipt.engine !== 'pi') return null;
		return typeof receipt.sessionFile === 'string' && receipt.sessionFile ? receipt.sessionFile : null;
	} catch {
		return null;
	}
}

export function sessionResponse(
	itemPublicId: string,
	runParam: string | null,
	database: DatabaseSync = db(),
	zeroshotDir?: string
): SessionResponse {
	const item = getWorkItemByPublicId(itemPublicId, database);
	if (!item) return { status: 404, body: { error: 'no such work item' } };

	const runs = listRunsForItem(item.id, database).sort((a, b) => b.id - a.id);
	const light: SessionRunRow[] = runs.map((r) => ({
		id: r.id,
		status: r.status,
		startedAt: r.startedAt,
		finishedAt: r.finishedAt,
		// pi runs transcript from their receipt's session file; zeroshot runs from the ledger.
		hasTranscript: Boolean(r.runId) || piSessionFileOf(r.id, database) !== null
	}));

	const selected = runParam === null ? (runs[0] ?? null) : (runs.find((r) => r.id === Number(runParam)) ?? null);
	if (runParam !== null && !selected) {
		return { status: 400, body: { error: `run ${runParam} does not belong to this item` } };
	}
	if (!selected) return { status: 409, body: { error: 'this item has no runs yet' } };

	// Engine 'pi': the transcript IS the pi session file the receipt names (readSessionTranscript
	// walks the JSONL: user + assistant messages, in order). Zeroshot runs keep the ledger path.
	const piFile = piSessionFileOf(selected.id, database);
	const piTurns = piFile ? readSessionTranscript(piFile) : [];
	const transcript = piTurns.length
		? null
		: selected.runId
			? readSession(selected.runId, zeroshotDir ? { zeroshotDir } : {})
			: null;
	const piMessages = piTurns.map((t) => ({
		at: Date.parse(t.timestamp) || 0,
		sender: t.role,
		kind: 'text' as const,
		text: t.text
	}));
	return {
		status: 200,
		body: {
			item: { publicId: item.publicId, title: item.title },
			runs: light,
			run: piMessages.length
				? {
						id: selected.id,
						status: selected.status,
						source: 'pi' as const,
						truncated: false,
						messages: piMessages
					}
				: transcript
					? {
							id: selected.id,
							status: selected.status,
							source: transcript.source,
							truncated: transcript.truncated,
							messages: transcript.messages
						}
					: null
		}
	};
}
