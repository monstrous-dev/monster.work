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

/** The app's own settlement warning on a receipt, when a pass-with-warning verdict stamped one. */
export function receiptWarning(r: ZeroshotReceipt | null): string | null {
	const w = r?.warning;
	return typeof w === 'string' && w.trim() ? w.trim() : null;
}

/** `receiptSummary` for the eye: the raw string cleaned of machine output, or null when nothing human is left. */
export function receiptSummaryProse(r: ZeroshotReceipt | null): string | null {
	return cleanProse(receiptSummary(r));
}

const REVIEW_WORDS = /review|approv|wait|pause|pending/;
const FAIL_WORDS = /fail|error|timeout|crash|abort/;

// ——— The settlement contract (AC3) ———
// A cluster settles only when its final agent ends with the closing JSON result block. When it
// doesn't, zeroshot retries and marks the run `structured_output_invalid` / MAX_ITERATIONS_REACHED
// — an output-contract miss, NOT a work failure. Recording that as `failed` stranded verified
// work (run silent-river-39: 29 tests green, task_failed anyway). The verdict below reads the run
// trace for the cluster's own verification evidence and settles those runs honestly as
// success-with-warning; the receipt carries the warning so no surface can claim a clean pass.

/** The one-line verdict for a settlement miss whose trace proves the work. Doubles as the receipt summary. */
export const SETTLEMENT_VERDICT =
	'Work verified in the run trace; the cluster settled without its closing JSON result block.';

/** The honest receipt warning that explains the pass-with-warning verdict. */
export const SETTLEMENT_WARNING =
	'settled without the closing JSON result block (structured_output_invalid) — classified as a pass with a warning because the run trace shows the work verified';

/** The timeout variant of the same honesty: the rope expired, the verification had already run green. */
export const TIMEOUT_WARNING =
	'the run rope expired while the cluster looped — classified as a pass with a warning because the run trace shows the work verified (tests green, no failed count)';

/** The one-line verdict for a timed-out run whose trace proves the work. */
export const TIMEOUT_VERDICT =
	'Work verified in the run trace; the cluster kept looping until its time rope expired.';

/** What a classification folds into the ledger: the verdict, plus the settlement warning when one was given. */
export interface RunClassification {
	status: RunStatus;
	summary: string | null;
	error: string | null;
	/** Present only on a success-with-warning: why the run passed despite a non-zero exit. */
	warning?: string;
}

/**
 * A settlement miss: the failure is the closing JSON block the run never emitted (or the retries
 * it burned), not the work. Read from the receipt's own codes first — the observed ground truth is
 * `outcome: "task_failure", code: "structured_output_invalid", kind: "declared_failure"` — then
 * from the trace, which is where resume attempts and stderr land the same facts.
 */
export function isSettlementMiss(receipt: ZeroshotReceipt | null, trace: string): boolean {
	const words = `${receipt?.code ?? ''} ${receipt?.kind ?? ''} ${receipt?.error ?? ''}`;
	if (/structured_output_invalid|missing_json|schema_validation/i.test(words)) return true;
	return /structured_output_invalid|missing required JSON block|MAX_ITERATIONS_REACHED/i.test(trace);
}

/** A test summary's passed count — vitest (`Tests  29 passed`), jest (`Tests: 29 passed`), pytest (`29 passed`). */
const PASSED_EVIDENCE =
	/\b(?:tests?|test files|specs?|suites)\b[^.\n]{0,40}?\b(\d+)\s+passed\b|^\s*(\d+)\s+passed\b(?:\s+in\b|\s*\()|\ball tests passed\b/gim;

/** A test summary's failed count, or a jest/vitest FAIL marker — any of these and the work is NOT verified. */
const FAILED_EVIDENCE =
	/\b(?:tests?|test files|specs?|suites)\b[^.\n]{0,40}?\b[1-9]\d*\s+failed\b|^\s*[1-9]\d*\s+failed\b|\bFAIL\s+\S/m;

/**
 * True when the trace records the cluster's own verification running green: a test summary with a
 * passed count (or an "all tests passed" line) and no failed count, no FAIL marker. Conservative
 * on purpose — no evidence means no pass, so a real failure can never hide behind this verdict.
 */
export function traceShowsVerifiedWork(trace: string): boolean {
	for (const m of trace.matchAll(PASSED_EVIDENCE)) {
		const count = m[1] ?? m[2];
		// "all tests passed" carries no count; a counted summary proves the work only past zero
		if (count === undefined || Number(count) > 0) return !FAILED_EVIDENCE.test(trace);
	}
	return false;
}

/** The settlement-miss line in a trace, for an error message a person can act on; null when none. */
function firstMatch(trace: string, re: RegExp): string | null {
	const m = re.exec(trace);
	return m ? m[0].trim() : null;
}

/**
 * What a finished CLI call means for the item. A zero exit is a pass unless the receipt's own
 * words say it is waiting on a human ("review") or failed; a non-zero exit is always a failure,
 * with the reason taken from the receipt, then the tail of stderr/stdout — EXCEPT the settlement
 * miss below: a cluster that did and verified the work but died on its output contract is not a
 * work failure, and recording it as one kills verified work (the observed silent-river-39 loss).
 */
export function classifyRun(
	exitCode: number,
	receipt: ZeroshotReceipt | null,
	stderr: string,
	stdout: string
): RunClassification {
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
	const trace = `${stdout}\n${stderr}`;
	if (isSettlementMiss(receipt, trace)) {
		// AC3: the cluster's own verification (tests green, recorded in the trace) outranks the
		// output-contract miss — settle as success-with-warning, and say so honestly in the receipt.
		if (traceShowsVerifiedWork(trace))
			return {
				status: 'done',
				summary: receiptSummary(receipt) ?? SETTLEMENT_VERDICT,
				error: null,
				warning: SETTLEMENT_WARNING
			};
		// Nothing in the trace proves the work — keep the failure, honestly labelled as the contract miss it is.
		const surfaced =
			receiptError(receipt) ??
			firstMatch(trace, /.*(structured_output_invalid|missing required JSON block|MAX_ITERATIONS_REACHED).*/i) ??
			(tail(stderr) || tail(stdout) || `zeroshot exited with code ${exitCode}`);
		const missError = /structured_output_invalid|missing required JSON block|MAX_ITERATIONS_REACHED/i.test(surfaced)
			? surfaced
			: `${surfaced} (settlement miss: the cluster settled without its closing JSON result block)`;
		return { status: 'failed', summary: null, error: missError };
	}
	const error = receiptError(receipt) ?? (tail(stderr) || tail(stdout) || `zeroshot exited with code ${exitCode}`);
	return { status: 'failed', summary: null, error };
}
