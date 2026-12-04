import type { RunStatus, ZeroshotReceipt } from '$lib/types';
import { cleanProse } from '$lib/prose';

// The receipt as a person reads it — the UI shows one sentence, never the payload. The cleaner
// itself lives in $lib/prose (shared: the browser renders it, the ledger tests it).
export { summarizeReceipt, receiptSentence, runSentence } from '$lib/prose';

// ——— Reading zeroshot's result receipt ———
// The CLI owns the shape; the app reads it tolerantly. Ground truth is a v7.0.1 file:
//   {"schema":"zeroshot-benchmark-result/v1","runId":"flaming-falcon-53","outcome":"completed",
//    "terminalOwner":"task","code":"ok","kind":"workflow_complete","retryable":false,...}
// Older / alternative shapes said clusterId and status; chief's adapter read summary/result.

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

/** The receipt's own id: v7 says runId; older shapes said clusterId. */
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

/** `receiptSummary` for the eye: the raw string cleaned of machine output, or null when nothing human is left. */
export function receiptSummaryProse(r: ZeroshotReceipt | null): string | null {
	return cleanProse(receiptSummary(r));
}

const REVIEW_WORDS = /review|approv|wait|pause|pending/;
const FAIL_WORDS = /fail|error|timeout|crash|abort/;

/**
 * What a finished CLI call means for the item. A zero exit is a pass unless the receipt's own
 * words say it is waiting on a human ("review") or failed; a non-zero exit is always a failure,
 * with the reason taken from the receipt, then the tail of stderr/stdout.
 */
export function classifyRun(
	exitCode: number,
	receipt: ZeroshotReceipt | null,
	stderr: string,
	stdout: string
): { status: RunStatus; summary: string | null; error: string | null } {
	const tail = (s: string) => s.trim().slice(-400);
	const words =
		`${receipt?.outcome ?? ''} ${receipt?.status ?? ''} ${receipt?.kind ?? ''} ${receipt?.code ?? ''}`.toLowerCase();
	if (exitCode === 0) {
		const summary = receiptSummary(receipt) ?? (stdout.trim() || null);
		if (FAIL_WORDS.test(words))
			return { status: 'failed', summary: null, error: receiptError(receipt) ?? 'zeroshot reported a failure' };
		if (REVIEW_WORDS.test(words)) return { status: 'review', summary, error: null };
		return { status: 'done', summary, error: null };
	}
	const error = receiptError(receipt) ?? (tail(stderr) || tail(stdout) || `zeroshot exited with code ${exitCode}`);
	return { status: 'failed', summary: null, error };
}
