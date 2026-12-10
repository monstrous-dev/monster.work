import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
	approvalPanel,
	diagnosticText,
	errorLine,
	failureEvidence,
	receiptRows,
	statusLabel,
	urgentLine
} from './format';

// ——— The pure text behind the mailbox and the approval gate ———

const review = (
	over: Partial<{ deliveryLevel: 'leave-local' | 'push' | 'pr' | 'ship'; latestRun: { status: string } | null }> = {}
) => ({
	status: 'review' as const,
	deliveryLevel: 'leave-local' as const,
	latestRun: { status: 'done' } as { status: string } | null,
	...over
});

describe('approvalPanel — which gate the work page shows', () => {
	it('nothing unless the item is in review', () => {
		expect(approvalPanel({ ...review(), status: 'queued' })).toBeNull();
		expect(approvalPanel({ ...review(), status: 'running' })).toBeNull();
		expect(approvalPanel({ ...review(), status: 'done' })).toBeNull();
	});

	it('the delivery gate when a passing run waits on a level beyond leave-local', () => {
		expect(approvalPanel(review({ deliveryLevel: 'push' }))).toMatchObject({
			kind: 'delivery',
			headline: 'Delivery push awaits your yes'
		});
		expect(approvalPanel(review({ deliveryLevel: 'pr' }))).toMatchObject({
			kind: 'delivery',
			headline: 'Delivery pull request awaits your yes'
		});
	});

	it('a plain review when the run itself paused, or when nothing is to be delivered', () => {
		expect(approvalPanel(review({ deliveryLevel: 'leave-local' }))).toMatchObject({ kind: 'review' });
		expect(approvalPanel(review({ deliveryLevel: 'push', latestRun: { status: 'review' } }))).toMatchObject({
			kind: 'review'
		});
		expect(approvalPanel(review({ deliveryLevel: 'push', latestRun: null }))).toMatchObject({ kind: 'review' });
	});
});

describe('urgentLine / errorLine — the second line of a row', () => {
	it('names the first urgent reason in words', () => {
		expect(urgentLine({ urgent: ['awaiting-approval'], blockedBy: [], blocks: [] })).toBe('awaiting your approval');
		expect(urgentLine({ urgent: ['needs-pick'], blockedBy: [], blocks: [] })).toBe('needs a pick — classify it');
		expect(urgentLine({ urgent: [], blockedBy: [], blocks: [] })).toBeNull();
	});

	it('blocked by names the targets by title when known, else by the id prefix', () => {
		const titles = new Map([['aaaaaaaa-1', 'Fix login']]);
		expect(urgentLine({ urgent: ['blocked'], blockedBy: ['aaaaaaaa-1', 'bbbbbbbb-2'], blocks: [] }, titles)).toBe(
			'blocked by Fix login, bbbbbbbb'
		);
		expect(urgentLine({ urgent: ['blocking'], blockedBy: [], blocks: ['aaaaaaaa-1'] }, titles)).toBe(
			'holds up Fix login'
		);
		expect(urgentLine({ urgent: ['blocking'], blockedBy: [], blocks: ['x', 'y'] }, titles)).toBe('holds up 2 items');
	});

	it('the error line prefers the item’s own note', () => {
		expect(errorLine({ errors: ['run-failed'], lastRunNote: 'timed out after 20 min' })).toBe('timed out after 20 min');
		expect(errorLine({ errors: ['run-refused'], lastRunNote: null })).toBe('the run was refused');
		expect(errorLine({ errors: [], lastRunNote: 'x' })).toBeNull();
	});

	it('the status badge says "in review" and "closed"', () => {
		expect(statusLabel('review')).toBe('in review');
		expect(statusLabel('dropped')).toBe('closed');
	});
});

describe('receiptRows — the receipt as a readable block', () => {
	const fixture = JSON.parse(readFileSync(new URL('../server/__fixtures__/receipt-v7.json', import.meta.url), 'utf8'));

	it('reads the v7 fields in a sensible order and leaves the noisy ones out', () => {
		expect(receiptRows(fixture)).toEqual([
			['Run id', 'flaming-falcon-53'],
			['Outcome', 'completed'],
			['Code', 'ok'],
			['Kind', 'workflow_complete'],
			['Terminal owner', 'task'],
			['Retryable', 'false'],
			['Diagnostic', '{"byteLength":0,"sha256":"e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"}']
		]);
	});

	it('an older shape reads clusterId and status; nothing yields nothing', () => {
		expect(receiptRows({ clusterId: 'c-1', status: 'passed', summary: 's' })).toEqual([
			['Run id', 'c-1'],
			['Outcome', 'passed']
		]);
		expect(receiptRows(null)).toEqual([]);
	});

	it('any other scalar the CLI wrote is still shown', () => {
		expect(receiptRows({ runId: 'r', attempt: 3 })).toEqual([
			['Run id', 'r'],
			['attempt', '3']
		]);
	});
});

describe("failureEvidence — a failed run's evidence, straight off the receipt", () => {
	// The observed run 21 (tinykv core): the ledger cut the stack mid-sentence and the real code
	// (structured_output_invalid, byteLength 0) lived only in the zsresult JSON on disk.
	const RUN21 = {
		schema: 'zeroshot-benchmark-result/v1',
		runId: 'tiny-kernel-21',
		outcome: 'task_failure',
		code: 'structured_output_invalid',
		kind: 'declared_failure',
		retryable: false,
		diagnostic: { byteLength: 0, sha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855' },
		summary:
			'Uncaught Error: assertion failed\n    at Queue.pop (src/queue.ts:42:11)\n    at runMicrotasks (<anonymous>)\n    at processTimers (node:internal/timers:499:9) — and the trace keeps going past any cap the ledger ever had'.repeat(
				4
			),
		error: 'the cluster settled without its closing JSON result block'
	};

	it('exposes outcome, code, retryable and the diagnostic — the fields the ledger once hid', () => {
		const ev = failureEvidence(RUN21);
		expect(ev).toMatchObject({
			outcome: 'task_failure',
			code: 'structured_output_invalid',
			retryable: false,
			diagnostic: '{"byteLength":0,"sha256":"e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"}'
		});
	});

	it('carries the FULL summary text — no mid-stack truncation, however long the trace', () => {
		const ev = failureEvidence(RUN21);
		expect(ev?.summary).toBe(RUN21.summary);
		expect(ev?.summary?.length).toBeGreaterThan(800); // well past every cap the ledger ever had (400)
		expect(ev?.summary?.endsWith('…')).toBe(false);
		expect(ev?.error).toBe('the cluster settled without its closing JSON result block');
	});

	it('an older shape reads status; retryable absent reads null, never a guess', () => {
		expect(failureEvidence({ status: 'failed', error: 'node exited 3' })).toEqual({
			outcome: 'failed',
			code: null,
			retryable: null,
			diagnostic: null,
			summary: null,
			error: 'node exited 3'
		});
	});

	it('empty fields and empty receipts say nothing — the caller decides what to show then', () => {
		expect(failureEvidence(null)).toBeNull();
		expect(failureEvidence({ schema: 'zeroshot-benchmark-result/v1' })).toBeNull();
		expect(failureEvidence({ diagnostic: {} })).toBeNull();
		expect(failureEvidence({ diagnostic: '   ' })).toBeNull();
		expect(failureEvidence({ retryable: true })).toMatchObject({ retryable: true });
	});

	it('diagnosticText turns whatever the CLI wrote into one readable string', () => {
		expect(diagnosticText({ byteLength: 0 })).toBe('{"byteLength":0}');
		expect(diagnosticText('payload empty')).toBe('payload empty');
		expect(diagnosticText(3)).toBe('3');
		expect(diagnosticText({})).toBeNull();
		expect(diagnosticText(null)).toBeNull();
	});
});
