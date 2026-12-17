import type { RunUsage, ZeroshotReceipt } from '$lib/types';
import { cleanProse } from '$lib/prose';

// The receipt as a person reads it — the UI shows one sentence, never the payload. The cleaner
// itself lives in $lib/prose (shared: the browser renders it, the ledger tests it).
export { summarizeReceipt, receiptSentence, runSentence } from '$lib/prose';

// ——— Reading a legacy run's result receipt ———
// The zeroshot CLI owned the shape (removed as an engine, 2026-12-17); the app still reads the
// historical rows tolerantly. Ground truth is a v7.0.1 file:
//   {"schema":"zeroshot-benchmark-result/v1","runId":"flaming-falcon-53","outcome":"completed",
//    "terminalOwner":"task","code":"ok","kind":"workflow_complete","retryable":false,...}
// Older / alternative shapes said clusterId and status; chief's adapter read summary/result.
// Pi runs write their own receipt shape (sessionId/sessionFile/engine) — same tolerant reader.

/** Parse the receipt; tolerate junk, BOM and trailing output. Null when there is nothing usable. */
export function parseReceipt(raw: string | null | undefined): ZeroshotReceipt | null {
	if (!raw) return null;
	try {
		const p = JSON.parse(raw.replace(/^\uFEFF/, '')) as unknown;
		return p && typeof p === 'object' && !Array.isArray(p) ? (p as ZeroshotReceipt) : null;
	} catch {
		return null;
	}
}

/** The receipt's own id: the legacy CLI said runId; older shapes said clusterId. */
export function receiptRunId(r: ZeroshotReceipt | null): string | null {
	return r?.runId ?? r?.clusterId ?? null;
}

/** Whatever the receipt says the work amounted to, for the ledger and the UI. */
export function receiptSummary(r: ZeroshotReceipt | null): string | null {
	const s = (r?.summary ?? r?.result ?? '').trim();
	return s ? s : null;
}

export function receiptError(r: ZeroshotReceipt | null): string | null {
	const e = (r?.error ?? '').trim();
	return e ? e : null;
}

/** The settlement warning a pass-with-warning verdict stamped on a receipt, when it did. */
export function receiptWarning(r: ZeroshotReceipt | null): string | null {
	const w = r?.warning;
	return typeof w === 'string' && w.trim() ? w.trim() : null;
}

/** `receiptSummary` for the eye: the raw string cleaned of machine output, or null when nothing human is left. */
export function receiptSummaryProse(r: ZeroshotReceipt | null): string | null {
	return cleanProse(receiptSummary(r));
}

function toUsage(
	seed: { input?: number; output?: number; cacheRead?: number; cacheWrite?: number; costTotal?: number },
	count: number,
	source: RunUsage['source']
): RunUsage {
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
