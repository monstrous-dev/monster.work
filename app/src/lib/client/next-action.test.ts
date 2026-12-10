import { describe, expect, it } from 'vitest';
import { nextActionFor, outcomeFor } from '$lib/client/next-action';
import { STATUSES, type RunSummary, type WorkItemStatus } from '$lib/types';

// The work page's one figure, decided by the status alone. The contract these tests pin: exactly
// one primary per screen — either a panel owns it, or the Execute card does — never both.

const run = (over: Partial<RunSummary> = {}): RunSummary => ({
	id: 10,
	workItemId: 1,
	runId: null,
	status: 'failed',
	summary: null,
	error: 'timed out after 20 min',
	startedAt: '2026-12-04T10:00:00.000Z',
	finishedAt: '2026-12-04T10:20:00.000Z',
	receipt: null,
	usage: null,
	artifactPath: null,
	...over
});

describe('nextActionFor — one primary per decision', () => {
	it('never leaves two primaries on one screen: the Execute card is solid only when it is the figure', () => {
		for (const status of STATUSES) {
			const next = nextActionFor({ status });
			expect(next.execute?.primary ?? false, status).toBe(next.owner === 'execute' && next.kind === 'run');
			expect(next.again, status).toBe(status === 'done');
		}
	});

	it("says it once (P1): no Execute card where the action is a panel's or the Item card's", () => {
		for (const status of ['captured', 'classifying', 'review', 'failed', 'done', 'dropped'] as WorkItemStatus[]) {
			expect(nextActionFor({ status }).execute, status).toBeNull();
		}
		// and where it exists, it is the run button or the live state — never a disabled restatement of a gate
		expect(nextActionFor({ status: 'queued' }).execute?.label).toBe('Run with zeroshot');
		expect(nextActionFor({ status: 'running' }).execute?.label).toBe('A run is live');
	});

	it('captured and classifying: the Classification panel confirms; there is no Execute card', () => {
		for (const status of ['captured', 'classifying'] as WorkItemStatus[]) {
			const next = nextActionFor({ status });
			expect(next.kind).toBe('classify');
			expect(next.owner).toBe('classification');
			expect(next.label).toBe('Confirm — queue for a run');
			expect(next.execute).toBeNull();
		}
	});

	it('review: the Approval gate approves; Execute waits for the approval', () => {
		const next = nextActionFor({ status: 'review' });
		expect(next.kind).toBe('approve');
		expect(next.owner).toBe('approval');
		expect(next.label).toBe('Approve');
		expect(next.execute).toBeNull();
	});

	it('failed: the figure is Retry run, owned by the outcome card — never "Run with zeroshot"', () => {
		const next = nextActionFor({ status: 'failed' });
		expect(next.kind).toBe('retry');
		expect(next.owner).toBe('outcome');
		expect(next.label).toBe('Retry run');
		expect(next.execute).toBeNull();
	});

	it('queued: Run with zeroshot on the Execute card is the one primary', () => {
		const next = nextActionFor({ status: 'queued' });
		expect(next.kind).toBe('run');
		expect(next.owner).toBe('execute');
		expect(next.label).toBe('Run with zeroshot');
		expect(next.execute).toMatchObject({ primary: true, disabled: false, label: 'Run with zeroshot' });
		expect(next.again).toBe(false);
	});

	it('running: the figure is the live state — no button is primary', () => {
		const next = nextActionFor({ status: 'running' });
		expect(next.kind).toBe('live');
		expect(next.owner).toBeNull();
		expect(next.label).toBeNull();
		expect(next.execute).toMatchObject({ primary: false, disabled: true, label: 'A run is live' });
	});

	it('done: no primary; "Run again" lives inside the Item card, and the Execute card is gone', () => {
		const next = nextActionFor({ status: 'done' });
		expect(next.kind).toBe('again');
		expect(next.owner).toBe('item');
		expect(next.label).toBeNull();
		expect(next.execute).toBeNull();
		expect(next.again).toBe(true);
	});

	it('dropped: nothing runs — no Execute card, no Run again', () => {
		const next = nextActionFor({ status: 'dropped' });
		expect(next.kind).toBe('closed');
		expect(next.owner).toBeNull();
		expect(next.execute).toBeNull();
		expect(next.again).toBe(false);
	});

	it('every status resolves to one owner', () => {
		const owners = STATUSES.map((status) => nextActionFor({ status }).owner);
		expect(owners.filter((o) => o === null)).toHaveLength(2); // running, dropped: a state, not a control
	});
});

describe('outcomeFor — the failure is the figure', () => {
	it('says a timeout as the ceiling it hit, once', () => {
		const o = outcomeFor({ status: 'failed', lastRunNote: 'timed out after 20 min', latestRun: run() });
		expect(o).toEqual({ text: 'The run hit its 20-minute ceiling.', ceiling: true, detail: null });
	});

	it('keeps the run’s own words when they say more than the bare timeout', () => {
		const o = outcomeFor({
			status: 'failed',
			lastRunNote: 'timed out after 20 min while the worker was still repairing',
			latestRun: run()
		});
		expect(o?.ceiling).toBe(true);
		expect(o?.text).toBe('The run hit its 20-minute ceiling.');
		expect(o?.detail).toBe('timed out after 20 min while the worker was still repairing');
	});

	it('passes a non-timeout failure through as it is', () => {
		const o = outcomeFor({ status: 'failed', lastRunNote: 'zeroshot CLI not found on PATH', latestRun: null });
		expect(o).toEqual({ text: 'zeroshot CLI not found on PATH', ceiling: false, detail: null });
	});

	it('falls back to the run’s sentence when the item has no note', () => {
		const o = outcomeFor({ status: 'failed', lastRunNote: null, latestRun: run({ error: 'the worker exited 3' }) });
		expect(o).toEqual({ text: 'the worker exited 3', ceiling: false, detail: null });
	});

	it('is null for every other status', () => {
		for (const status of STATUSES) {
			if (status === 'failed') continue;
			expect(outcomeFor({ status, lastRunNote: 'timed out after 20 min', latestRun: run() }), status).toBeNull();
		}
	});
});
