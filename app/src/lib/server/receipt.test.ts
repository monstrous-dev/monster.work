import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { capSentence, cleanProse, runSentence } from '$lib/prose';
import {
	SETTLEMENT_VERDICT,
	SETTLEMENT_WARNING,
	classifyRun,
	isSettlementMiss,
	parseReceipt,
	receiptError,
	receiptRunId,
	receiptSummary,
	receiptWarning,
	summarizeReceipt,
	traceShowsVerifiedWork
} from '$lib/server/receipt';

// Ground truth: a v7.0.1 receipt from a real run on this machine (chief's sessions dir).
const v7 = fs.readFileSync(new URL('./__fixtures__/receipt-v7.json', import.meta.url), 'utf8');

describe('parseReceipt', () => {
	it('reads a real v7.0.1 receipt: runId, outcome, code, kind', () => {
		const r = parseReceipt(v7);
		expect(r).toMatchObject({
			runId: 'flaming-falcon-53',
			outcome: 'completed',
			code: 'ok',
			kind: 'workflow_complete'
		});
		expect(receiptRunId(r)).toBe('flaming-falcon-53');
		expect(receiptSummary(r)).toBeNull();
		expect(receiptError(r)).toBeNull();
	});

	it("reads chief's older shape: clusterId + status + summary", () => {
		const r = parseReceipt('{"clusterId":"bold-atlas-51","status":"passed","summary":"fixed the login submit"}');
		expect(receiptRunId(r)).toBe('bold-atlas-51');
		expect(receiptSummary(r)).toBe('fixed the login submit');
		expect(classifyRun(0, r, '', '').status).toBe('done');
	});

	it('survives junk: not JSON, arrays, null, empty, a BOM, trailing output', () => {
		expect(parseReceipt('not json')).toBeNull();
		expect(parseReceipt('[1,2]')).toBeNull();
		expect(parseReceipt('null')).toBeNull();
		expect(parseReceipt('')).toBeNull();
		expect(parseReceipt(null)).toBeNull();
		expect(parseReceipt(undefined)).toBeNull();
		expect(parseReceipt('\uFEFF{"runId":"bom-1"}')).toEqual({ runId: 'bom-1' });
	});
});

describe('classifyRun', () => {
	it('a zero exit with the v7 receipt is done', () => {
		expect(classifyRun(0, parseReceipt(v7), '', 'cluster complete\n')).toEqual({
			status: 'done',
			summary: 'cluster complete',
			error: null
		});
	});

	it('a zero exit whose receipt says it is waiting on a human is review', () => {
		expect(classifyRun(0, { status: 'awaiting_approval' }, '', '')).toEqual({
			status: 'review',
			summary: null,
			error: null
		});
		expect(classifyRun(0, { outcome: 'pending_review' }, '', '')).toMatchObject({ status: 'review' });
	});

	it("a zero exit whose receipt says failed is failed, with the receipt's error", () => {
		expect(classifyRun(0, { outcome: 'failed', error: 'verifier rejected twice' }, '', '')).toEqual({
			status: 'failed',
			summary: null,
			error: 'verifier rejected twice'
		});
	});

	it('a non-zero exit is failed: receipt error, else the tail of stderr, else stdout, else the code', () => {
		expect(classifyRun(1, { error: 'provider "pi" not configured' }, 'noise', '').error).toBe(
			'provider "pi" not configured'
		);
		expect(classifyRun(1, null, 'Error: no auth\n', '').error).toBe('Error: no auth');
		expect(classifyRun(1, null, '', 'the verifier said no').error).toBe('the verifier said no');
		expect(classifyRun(-1, null, '', '').error).toBe('zeroshot exited with code -1');
	});

	it('keeps only the last 400 characters of a long stderr', () => {
		const { error } = classifyRun(1, null, 'x'.repeat(1000) + 'THE END', '');
		expect(error).toHaveLength(400);
		expect(error?.endsWith('THE END')).toBe(true);
	});
});

// Ground truth: the observed settlement-miss receipt (run silent-river-39, 2026-12-09): the worker
// implemented everything, 29 tests green in the trace, but the run died on its output contract and
// the ledger recorded a work failure. This block pins the new verdict: success-with-warning.
const SETTLEMENT_RECEIPT = JSON.stringify({
	schema: 'zeroshot-benchmark-result/v1',
	runId: 'silent-river-39',
	outcome: 'task_failure',
	terminalOwner: 'task',
	code: 'structured_output_invalid',
	kind: 'declared_failure',
	retryable: false
});
const GREEN = ' Test Files  4 passed (4)\n      Tests  29 passed (29)\n';

describe('settlement misses — verified work must not die as task_failed (AC3/AC4)', () => {
	it('a structured_output_invalid receipt over a green trace settles as done-with-warning, honestly', () => {
		const r = parseReceipt(SETTLEMENT_RECEIPT);
		const c = classifyRun(1, r, '', GREEN);
		expect(c.status).toBe('done');
		expect(c.error).toBeNull();
		expect(c.warning).toBe(SETTLEMENT_WARNING);
		expect(c.summary).toBe(SETTLEMENT_VERDICT);
		// the warning rides on the receipt, so every surface that shows the payload shows the honesty
		expect(receiptWarning({ ...r, warning: c.warning })).toBe(SETTLEMENT_WARNING);
		expect(receiptWarning(r)).toBeNull();
	});

	it('MAX_ITERATIONS_REACHED burned on a resume attempt reads as a settlement miss from the trace alone', () => {
		const c = classifyRun(1, null, '', `${GREEN}\ncluster failed: MAX_ITERATIONS_REACHED\n`);
		expect(c.status).toBe('done');
		expect(c.warning).toBe(SETTLEMENT_WARNING);
	});

	it('a settlement miss with nothing green in the trace stays failed, labelled as the contract miss', () => {
		const r = parseReceipt(SETTLEMENT_RECEIPT);
		expect(classifyRun(1, r, '', 'the worker chatted but never verified')).toMatchObject({
			status: 'failed',
			summary: null,
			error: expect.stringContaining('settlement miss: the cluster settled without its closing JSON result block')
		});
	});

	it('a red trace keeps the run failed — verification is never assumed from a settlement miss alone', () => {
		const r = parseReceipt(SETTLEMENT_RECEIPT);
		const red = ' Test Files  3 passed (4)\n      Tests  29 failed (29)\nFAIL  src/store.test.ts';
		expect(classifyRun(1, r, '', red)).toMatchObject({ status: 'failed', summary: null });
	});

	it('a non-settlement failure over a green trace stays failed — only the contract miss upgrades', () => {
		expect(classifyRun(1, { error: 'provider "pi" is not configured' }, '', GREEN)).toMatchObject({
			status: 'failed',
			error: 'provider "pi" is not configured'
		});
	});

	it('isSettlementMiss reads the receipt codes first, then the trace', () => {
		expect(isSettlementMiss(parseReceipt(SETTLEMENT_RECEIPT), '')).toBe(true);
		expect(isSettlementMiss(null, 'Agent worker output missing required JSON block.')).toBe(true);
		expect(isSettlementMiss({ error: 'provider "pi" is not configured' }, '')).toBe(false);
		expect(isSettlementMiss(null, 'Error: no auth')).toBe(false);
	});

	it('traceShowsVerifiedWork reads vitest, jest and pytest summaries; no evidence means no pass', () => {
		expect(traceShowsVerifiedWork(GREEN)).toBe(true);
		expect(traceShowsVerifiedWork('Tests: 29 passed, 29 total')).toBe(true);
		expect(traceShowsVerifiedWork('29 passed in 1.2s')).toBe(true);
		expect(traceShowsVerifiedWork('All tests passed.')).toBe(true);
		expect(traceShowsVerifiedWork('Tests  0 passed (0)')).toBe(false);
		expect(traceShowsVerifiedWork('a long log with no test summary')).toBe(false);
		expect(traceShowsVerifiedWork('Tests  29 passed (29)\nFAIL  src/a.test.ts > case')).toBe(false);
	});
});

// The shape that leaked onto the work page in gauntlet round 2, printed as the run's error and as
// the item's note: a worker's message envelope, cut mid-key by the 400-char tail, holding a
// <script> block — twice, joined the way a cluster's output is joined.
const LEAKED =
	'nt":{"type":"text","text":"<script lang=\\"ts\\">\\n\\timport { render } from \"./x\"; render() ... worker | ' +
	'{\\"content\\":[{\\"type\\":\\"text\\",\\"text\\":\\"436 site/index.html\\n\\t<div class=\\"x\\"> ... worker | ' +
	'{\\"content\\":[{\\"type\\":\\"text\\",\\"text\\":\\"<script lang=\\"ts\\">\\n\\timport';

describe('summarizeReceipt', () => {
	it('never shows the payload: the leaked envelope reads as no summary at all', () => {
		expect(summarizeReceipt({ error: LEAKED })).toBe('Run finished with no summary.');
		expect(summarizeReceipt({ summary: LEAKED, result: LEAKED, error: LEAKED })).toBe('Run finished with no summary.');
	});

	it('prefers the summary, then the result, then a cleaned error — one sentence, capped', () => {
		expect(summarizeReceipt({ summary: 'Fixed the login submit.', result: 'x', error: 'y' })).toBe(
			'Fixed the login submit.'
		);
		expect(summarizeReceipt({ result: '{"content":[{"type":"text","text":"Added the CSV export."}]}' })).toBe(
			'Added the CSV export.'
		);
		expect(summarizeReceipt({ error: '  verifier <b>rejected</b>   twice\n' })).toBe('verifier rejected twice');
		expect(summarizeReceipt({ error: 'Error: no auth\n    at run (zeroshot.ts:1:2)' })).toBe('Error: no auth');
		const long = 'word '.repeat(60).trim();
		expect(summarizeReceipt({ summary: long })).toHaveLength(200);
		expect(summarizeReceipt({ summary: long }).endsWith('…')).toBe(true);
	});

	it('a real v7 receipt with nothing to say, null, and junk all read the same', () => {
		expect(summarizeReceipt(parseReceipt(v7))).toBe('Run finished with no summary.');
		expect(summarizeReceipt(null)).toBe('Run finished with no summary.');
		expect(summarizeReceipt({ error: 'C:\\Users\\me\\zeroshot.cmd ENOENT' })).toBe(
			'C:\\Users\\me\\zeroshot.cmd ENOENT'
		);
	});

	it('a run row says its error in one sentence, or says that there is none', () => {
		expect(runSentence({ status: 'failed', summary: null, error: LEAKED, receipt: null })).toBe(
			'The run failed without a plain summary — the raw receipt has the output.'
		);
		expect(runSentence({ status: 'done', summary: null, error: null, receipt: { summary: 'All gates passed.' } })).toBe(
			'All gates passed.'
		);
		expect(runSentence({ status: 'done', summary: null, error: null, receipt: parseReceipt(v7) })).toBe(
			'Run finished with no summary.'
		);
	});
});

describe('cleanProse', () => {
	it('pulls the text out of an envelope and drops code, tags and scaffolding', () => {
		expect(cleanProse('{"content":[{"type":"text","text":"<script lang=\\"ts\\">x()</script>Fixed it."}]}')).toBe(
			'Fixed it.'
		);
		expect(cleanProse('436 site/index.html ... worker | {"content":[')).toBeNull();
		expect(cleanProse('')).toBeNull();
		expect(cleanProse(null)).toBeNull();
	});

	it('caps with the ellipsis inside the budget', () => {
		expect(capSentence('abcdef', 4)).toBe('abc…');
		expect(capSentence('abc', 4)).toBe('abc');
	});
});
