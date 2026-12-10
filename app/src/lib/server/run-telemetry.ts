import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type { RunUsage, ZeroshotReceipt } from '$lib/types';

// ——— Per-run usage: real token and cost numbers (the observability bar, D4) ———
// zeroshot v7 writes a telemetry artifact beside the receipt (run-N.zsresult.json.telemetry.json,
// schema zeroshot-benchmark-telemetry/v1) by aggregating TOKEN_USAGE ledger messages — but it only
// publishes those on the task-completed path (agent-lifecycle.js: publishTokenUsage sits after
// publishTaskCompleted), so a failed or settlement-missed cluster's artifact reports messageCount
// with every counter zero (run 21: 4631 messages, 0 tokens, $0). The workers' pi sessions run with
// --no-session, so there are no session JSONLs to fall back to either. The durable record of what
// the models actually spent IS the run ledger's AGENT_OUTPUT stream (~/.zeroshot/<runId>.db),
// where every pi message_update carries that message's usage {input, output, cacheRead, cacheWrite,
// cost.total} — one API call per assistant message.
//
// This module reads that stream into per-run totals, writes a corrected telemetry file beside the
// artifact when zeroshot's own is all zero, and stamps the numbers into the receipt
// (telemetryUsage) so the runs ledger can show cost at all times. Reads never spawn the CLI and
// never throw; zeroshot's own artifact is never overwritten — the corrected file sits beside it.

export const TELEMETRY_SCHEMA = 'monster-run-telemetry/v1';

/** The zeroshot telemetry artifact's schema marker (ground truth: a live run-*.telemetry.json). */
const ZEROSHOT_TELEMETRY_SCHEMA = 'zeroshot-benchmark-telemetry/v1';

/** The usage block as the pi stream carries it — one API call, nested cost (camelCase unlike the artifact's). */
interface StreamUsage {
	input?: number;
	output?: number;
	cacheRead?: number;
	cacheWrite?: number;
	cost?: { total?: number };
}

/** The same numbers flattened, the shape every aggregator and reader in this module works in. */
interface UsageSeed {
	input?: number;
	output?: number;
	cacheRead?: number;
	cacheWrite?: number;
	costTotal?: number;
}

export interface LedgerUsage {
	usage: RunUsage;
	/** All messages in the run ledger — what zeroshot's own telemetry would print as messageCount. */
	messageCount: number;
}

/** All-zero counters — the shape zeroshot writes when it never recorded TOKEN_USAGE. */
function isZeroUsage(u: Omit<RunUsage, 'source' | 'artifact'>): boolean {
	return (
		u.inputTokens === 0 &&
		u.outputTokens === 0 &&
		u.cacheReadInputTokens === 0 &&
		u.cacheCreationInputTokens === 0 &&
		u.totalCostUsd === 0 &&
		u.count === 0
	);
}

function toUsage(seed: UsageSeed, count: number, source: RunUsage['source']): RunUsage {
	const token = (n: number | undefined) => Math.max(0, Math.round(n ?? 0));
	return {
		inputTokens: token(seed.input),
		outputTokens: token(seed.output),
		cacheReadInputTokens: token(seed.cacheRead),
		cacheCreationInputTokens: token(seed.cacheWrite),
		totalCostUsd: Math.round(Math.max(0, seed.costTotal ?? 0) * 1e6) / 1e6,
		count,
		source
	};
}

/** The usage record in zeroshot's telemetry artifact (tokensByRole._total); null when absent, junk, or all zero. */
export function usageFromTelemetryArtifact(raw: unknown): RunUsage | null {
	if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
	const t = raw as { schema?: unknown; tokensByRole?: unknown };
	if (t.schema !== ZEROSHOT_TELEMETRY_SCHEMA || !t.tokensByRole || typeof t.tokensByRole !== 'object') return null;
	const total = (t.tokensByRole as Record<string, unknown>)['_total'];
	if (!total || typeof total !== 'object' || Array.isArray(total)) return null;
	const s = total as Record<string, unknown>;
	const n = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : 0);
	const usage = toUsage(
		{
			input: n(s['inputTokens']),
			output: n(s['outputTokens']),
			cacheRead: n(s['cacheReadInputTokens']),
			cacheWrite: n(s['cacheCreationInputTokens']),
			costTotal: n(s['totalCostUsd'])
		},
		n(s['count']),
		'zeroshot-artifact'
	);
	return isZeroUsage(usage) ? null : usage;
}

/** One row of the run ledger's AGENT_OUTPUT stream: {type:'json', line:'<pi event JSON>'} per event. */
export interface LedgerRow {
	sender: string;
	content_data: string | null;
}

/**
 * Aggregate per-message usage from a run's pi event stream, in stream order. Usage arrives on
 * message_update events as the in-flight message's API-call usage, repeated identically across
 * that message's deltas — so the LAST usage per message window (message_start..message_end) is
 * that message's final call, and summing one value per window is the run's real spend. Windows
 * are tracked per sender so interleaved workers cannot borrow each other's usage; usage seen
 * before any message_start (a compacted or tail stream) is still counted — a real spend beats a
 * tidy invariant. Torn/malformed stream lines are noise and are skipped (the run-logs formatter's
 * precedent).
 */
export function usageFromAgentOutput(rows: readonly LedgerRow[]): RunUsage {
	const windows = new Map<string, UsageSeed>(); // `${sender}#${messageIndex}` -> last usage seen
	const current = new Map<string, number>(); // sender -> current message index (0 before the first start)

	for (const row of rows) {
		if (!row.content_data) continue;
		let event: { type?: string; usage?: StreamUsage } | null = null;
		try {
			const payload = JSON.parse(row.content_data) as { type?: string; line?: string };
			if (payload.type !== 'json' || typeof payload.line !== 'string') continue;
			event = JSON.parse(payload.line) as { type?: string; usage?: StreamUsage };
		} catch {
			continue; // a torn/dropped stream line is noise, not a usage record
		}
		const sender = row.sender || 'unknown';
		if (event.type === 'message_start') current.set(sender, (current.get(sender) ?? 0) + 1);
		if (event.type !== 'message_update' || !event.usage || typeof event.usage !== 'object') continue;
		const seed = event.usage;
		const key = `${sender}#${current.get(sender) ?? 0}`;
		// Flatten to the module's seed shape; last usage wins — the window's final call.
		windows.set(key, {
			input: seed.input,
			output: seed.output,
			cacheRead: seed.cacheRead,
			cacheWrite: seed.cacheWrite,
			costTotal: seed.cost?.total
		});
	}

	const totals = { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, costTotal: 0 };
	for (const seed of windows.values()) {
		totals.input += seed.input ?? 0;
		totals.output += seed.output ?? 0;
		totals.cacheRead += seed.cacheRead ?? 0;
		totals.cacheWrite += seed.cacheWrite ?? 0;
		totals.costTotal += seed.costTotal ?? 0;
	}
	return toUsage(totals, windows.size, 'ledger-events');
}

/** True when the name cannot name a file in the zeroshot dir (path separators, '..'). */
function unsafeRunId(runId: string): boolean {
	return !/^[^/\\]+$/.test(runId) || runId.includes('..');
}

function isFile(p: string): boolean {
	try {
		return fs.statSync(p).isFile();
	} catch {
		return false;
	}
}

/**
 * Read a run's usage from its zeroshot message ledger (~/.zeroshot/<runId>.db, read-only — a live
 * cluster keeps writing; a reader never contends with it). Null when the ledger is gone
 * (old runs, manual cleanup) or unreadable — the artifact is then the only candidate source.
 */
export function readLedgerUsage(zeroshotDir: string, runId: string): LedgerUsage | null {
	if (unsafeRunId(runId)) return null;
	const dbPath = path.join(zeroshotDir, `${runId}.db`);
	if (!isFile(dbPath)) return null;
	try {
		const d = new DatabaseSync(dbPath, { readOnly: true });
		try {
			const rows = d
				.prepare(`SELECT sender, content_data FROM messages WHERE topic = 'AGENT_OUTPUT' ORDER BY timestamp, rowid`)
				.all() as unknown as LedgerRow[];
			const messageCount = Number((d.prepare('SELECT COUNT(*) AS n FROM messages').get() as { n: number })['n'] ?? 0);
			return { usage: usageFromAgentOutput(rows), messageCount };
		} finally {
			d.close();
		}
	} catch {
		return null; // unreadable/corrupt ledger — a corrected file is out of reach for this run
	}
}

export interface RunTelemetryCapture {
	usage: RunUsage;
	/** The corrected telemetry file written beside zeroshot's all-zero artifact (its basename). */
	artifact: string | null;
}

export interface CollectRunTelemetryOptions {
	/** The run row's id — names the artifact pair run-N.zsresult.json(.telemetry.json|.telemetry). */
	runRowId: number;
	/** zeroshot's own run id, from the receipt; null = nothing to read. */
	zeroshotRunId: string | null;
	/** The item's dir: where the receipt and telemetry artifacts live. */
	itemDir: string;
	/** Defaults to ~/.zeroshot; tests inject a fixture dir. */
	zeroshotDir?: string;
}

/**
 * Everything a settled run should know about its spend: zeroshot's telemetry artifact first (the
 * day zeroshot fixes its wiring, its numbers win), the run's own pi event stream as the fallback
 * — writing a corrected run-N.telemetry.json when the artifact is missing or all zero. Null when
 * neither source yields non-zero usage: nothing captured means nothing stamped, never zeros.
 */
export function collectRunTelemetry(opts: CollectRunTelemetryOptions): RunTelemetryCapture | null {
	try {
		const artifactPath = path.join(opts.itemDir, `run-${opts.runRowId}.zsresult.json.telemetry.json`);
		const fromArtifact = usageFromTelemetryArtifact(readJson(artifactPath));
		if (fromArtifact) return { usage: fromArtifact, artifact: null };

		if (!opts.zeroshotRunId) return null;
		const dir = opts.zeroshotDir ?? path.join(os.homedir(), '.zeroshot');
		const ledger = readLedgerUsage(dir, opts.zeroshotRunId);
		if (!ledger || isZeroUsage(ledger.usage)) return null;
		const name = `run-${opts.runRowId}.telemetry.json`;
		const written = writeJson(path.join(opts.itemDir, name), {
			schema: TELEMETRY_SCHEMA,
			runId: opts.zeroshotRunId,
			run: opts.runRowId,
			messageCount: ledger.messageCount,
			tokens: toUsage(
				{
					input: ledger.usage.inputTokens,
					output: ledger.usage.outputTokens,
					cacheRead: ledger.usage.cacheReadInputTokens,
					cacheWrite: ledger.usage.cacheCreationInputTokens,
					costTotal: ledger.usage.totalCostUsd
				},
				ledger.usage.count,
				'ledger-events'
			),
			source: 'ledger-events',
			note: 'zeroshot published no TOKEN_USAGE for this run (failed/settlement-missed clusters never do); these totals come from the run ledger AGENT_OUTPUT stream'
		});
		return written ? { usage: ledger.usage, artifact: name } : null;
	} catch {
		return null; // telemetry must never fail a run
	}
}

/** The receipt with the capture stamped in (telemetryUsage); the receipt itself when there is nothing to stamp. */
export function withTelemetryUsage(
	receipt: ZeroshotReceipt | null,
	capture: RunTelemetryCapture | null
): ZeroshotReceipt | null {
	if (!receipt || !capture) return receipt;
	return {
		...receipt,
		telemetryUsage: { ...capture.usage, ...(capture.artifact ? { artifact: capture.artifact } : {}) }
	};
}

/** A stored receipt's stamped usage, read back for the ledger — null when the run predates the stamp. */
export function receiptUsage(receipt: ZeroshotReceipt | null): RunUsage | null {
	const u = receipt?.telemetryUsage;
	if (!u || typeof u !== 'object') return null;
	const s = u as unknown as Record<string, unknown>;
	const n = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : 0);
	return toUsage(
		{
			input: n(s['inputTokens']),
			output: n(s['outputTokens']),
			cacheRead: n(s['cacheReadInputTokens']),
			cacheWrite: n(s['cacheCreationInputTokens']),
			costTotal: n(s['totalCostUsd'])
		},
		n(s['count']),
		s['source'] === 'zeroshot-artifact' ? 'zeroshot-artifact' : 'ledger-events'
	);
}

function readJson(p: string): unknown {
	if (!isFile(p)) return null;
	try {
		return JSON.parse(fs.readFileSync(p, 'utf8')) as unknown;
	} catch {
		return null;
	}
}

/** Atomic-in-spirit (write temp, rename) telemetry file; false when the write failed. */
function writeJson(p: string, value: unknown): boolean {
	try {
		const tmp = `${p}.tmp`;
		fs.writeFileSync(tmp, JSON.stringify(value), 'utf8');
		fs.renameSync(tmp, p);
		return true;
	} catch {
		return false;
	}
}
