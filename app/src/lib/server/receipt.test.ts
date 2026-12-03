import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { classifyRun, parseReceipt, receiptError, receiptRunId, receiptSummary } from '$lib/server/receipt';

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
