import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { capSentence, cleanProse, runSentence } from '$lib/prose';
import {
	classifyRun,
	parseReceipt,
	receiptError,
	receiptRunId,
	receiptSummary,
	summarizeReceipt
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
		expect(summarizeReceipt({ summary: LEAKED, result: LEAKED, error: LEAKED })).toBe(
			'Run finished with no summary.'
		);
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
