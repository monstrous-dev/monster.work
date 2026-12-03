import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
	liveRuns,
	setRecapWriter,
	startZeroshotRun,
	stopAllRuns,
	type RunOptions,
	type ZeroshotRunner
} from '$lib/server/zeroshot';
import { listEventsForItem } from '$lib/server/events';
import { createWorkItem, enrichBoard, getWorkItemByPublicId, getRun } from '$lib/server/workitems';
import { freshDb } from '$lib/server/testing';
import type { WorkItem } from '$lib/types';

// ——— One run, settled: the ledger, the item, the feed row and the recap hook, together ———
// The CLI is an injectable runner, the recap writer a spy: nothing here spawns zeroshot or pi.

let TMP = '';
beforeEach(() => {
	TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'monster-settle-'));
});
afterEach(() => {
	setRecapWriter(null);
	fs.rmSync(TMP, { recursive: true, force: true, maxRetries: 3 });
});

const V7 = JSON.parse(fs.readFileSync(new URL('./__fixtures__/receipt-v7.json', import.meta.url), 'utf8')) as Record<
	string,
	unknown
>;

const okRunner: ZeroshotRunner = async (args, opts: RunOptions) => {
	opts.onSpawn?.(4321, () => {});
	fs.writeFileSync(
		args[args.indexOf('--result-file') + 1],
		JSON.stringify({ ...V7, summary: 'Fixed the button; a unit test covers it.' }),
		'utf8'
	);
	return { code: 0, stdout: 'cluster complete\n', stderr: '' };
};
const failRunner: ZeroshotRunner = async (_args, opts: RunOptions) => {
	opts.onSpawn?.(4321, () => {});
	return { code: 1, stdout: '', stderr: 'zeroshot: provider refused the request' };
};

function item(d = freshDb(), over: Partial<Parameters<typeof createWorkItem>[0]> = {}): WorkItem {
	return createWorkItem(
		{
			title: 'Fix the login button',
			spec: 'The login button never submits on Safari 17.',
			targetProject: TMP,
			...over
		},
		d
	);
}

describe('a passing run', () => {
	it('leave-local: the item is done, one passed Update with the summary, and the recap writer is handed the run', async () => {
		const d = freshDb();
		const it_ = item(d);
		const writer = vi.fn(async () => 'recap');
		setRecapWriter(writer);
		const handle = startZeroshotRun(it_, { database: d, runner: okRunner, itemsDir: TMP, home: TMP });
		expect(liveRuns(d)).toEqual([
			expect.objectContaining({ id: handle.run.id, publicId: it_.publicId, title: it_.title })
		]);
		const run = await handle.done;
		expect(run).toMatchObject({
			status: 'done',
			runId: 'flaming-falcon-53',
			summary: 'Fixed the button; a unit test covers it.'
		});
		expect(getWorkItemByPublicId(it_.publicId, d)).toMatchObject({
			status: 'done',
			lastRunNote: null,
			runId: 'flaming-falcon-53',
			readAt: null
		});
		expect(listEventsForItem(it_.id, d)).toEqual([
			expect.objectContaining({ kind: 'passed', text: 'run #1 passed — Fixed the button; a unit test covers it.' })
		]);
		expect(writer).toHaveBeenCalledTimes(1);
		expect(writer).toHaveBeenCalledWith(handle.run.id, d);
		expect(liveRuns(d)).toEqual([]);
	});

	it('beyond leave-local: the item parks in review with an awaiting-approval Update', async () => {
		const d = freshDb();
		const it_ = item(d, { deliveryLevel: 'push' });
		setRecapWriter(vi.fn(async () => null));
		const handle = startZeroshotRun(it_, { database: d, runner: okRunner, itemsDir: TMP, home: TMP });
		await handle.done;
		const [row] = enrichBoard([getWorkItemByPublicId(it_.publicId, d)!]);
		expect(row).toMatchObject({ status: 'review', phase: 'awaiting-approval', urgent: ['awaiting-approval'] });
		expect(listEventsForItem(it_.id, d)[0]).toMatchObject({
			kind: 'awaiting-approval',
			text: 'delivery push awaits your approval — run #1 passed'
		});
	});

	it('a failed run: the item fails with the reason on it, a failed Update, and still gets a recap', async () => {
		const d = freshDb();
		const it_ = item(d);
		const writer = vi.fn(async () => 'the recovery path');
		setRecapWriter(writer);
		const handle = startZeroshotRun(it_, { database: d, runner: failRunner, itemsDir: TMP, home: TMP });
		const run = await handle.done;
		expect(run).toMatchObject({ status: 'failed', error: 'zeroshot: provider refused the request' });
		expect(getWorkItemByPublicId(it_.publicId, d)).toMatchObject({
			status: 'failed',
			lastRunNote: 'zeroshot: provider refused the request'
		});
		expect(listEventsForItem(it_.id, d)[0]).toMatchObject({
			kind: 'failed',
			text: 'run #1 failed: zeroshot: provider refused the request'
		});
		expect(writer).toHaveBeenCalledWith(handle.run.id, d);
	});
});

describe('a run written twice', () => {
	it('a stop by the shutdown and then the executor’s own finish keep the first milestone — one failed Update', async () => {
		const d = freshDb();
		const it_ = item(d);
		// A runner that waits to be killed, like a real child.
		let release!: () => void;
		const gate = new Promise<void>((r) => (release = r));
		const slow: ZeroshotRunner = async (_args, opts) => {
			opts.onSpawn?.(4321, () => {});
			await gate;
			return { code: -1, stdout: '', stderr: '' };
		};
		const handle = startZeroshotRun(it_, { database: d, runner: slow, itemsDir: TMP, home: TMP });
		await vi.waitFor(() => expect(liveRuns(d)).toHaveLength(1));
		expect(stopAllRuns('server shutdown')).toBe(1);
		expect(getRun(handle.run.id, d)).toMatchObject({ status: 'failed', error: 'server shutdown' });
		release();
		await handle.done;
		expect(getRun(handle.run.id, d)).toMatchObject({ status: 'failed', error: 'server shutdown' });
		expect(listEventsForItem(it_.id, d).map((e) => e.kind)).toEqual(['failed']);
		expect(getWorkItemByPublicId(it_.publicId, d)?.status).toBe('failed');
	});
});

describe('liveRuns', () => {
	it('reads the ledger for the clusters this process spawned — nothing when none are live', () => {
		const d = freshDb();
		expect(liveRuns(d)).toEqual([]);
	});
});
