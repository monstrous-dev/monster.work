import os from 'node:os';
import type { DatabaseSync } from 'node:sqlite';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { InboxProcessor, TICK_MS, type Confirm, type Kick, type Start } from '$lib/server/processor';
import { clearProposals, getProposal, needsPick, rememberProposal } from '$lib/server/proposals';
import { registerProject } from '$lib/server/projects';
import {
	REFUSAL_PREFIX,
	confirmClassification,
	createWorkItem,
	finishRun,
	getWorkItemByPublicId,
	refuseRun,
	setDependencies,
	setItemStatus,
	setLastRunNote,
	startRun
} from '$lib/server/workitems';
import { setMaxConcurrentRuns } from '$lib/server/run-limits';
import { freshDb } from '$lib/server/testing';
import type { ClassificationProposal, WorkItemWithRun } from '$lib/types';

// ——— The background processor (ADR-0010) with a fake kick, a fake confirm and a fake start ———
// The fakes do to the ledger what the real ones do (classifying → a remembered proposal; a
// running run row, the item `running`); a helper settles the run the way finishRun does. No pi,
// no zeroshot, and no timer except in the start/stop test.

const T = Date.parse('2026-12-02T12:00:00.000Z');
const at = (offsetMs: number): string => new Date(T + offsetMs).toISOString();
const NOW = at(5_000);
const SPEC = 'The login button never submits on Safari 17. Make it submit and verify with a unit test.';

const soundProposal = (): ClassificationProposal => ({
	profile: 'bugfix',
	targetProject: null,
	rationale: 'clear defect',
	error: null
});
const pickProposal = (error = 'the classifier answered off-format — pick a profile'): ClassificationProposal => ({
	profile: null,
	targetProject: null,
	rationale: null,
	error
});

const stamp = (db: DatabaseSync, id: number, createdAt: string): void => {
	db.prepare('UPDATE work_items SET createdAt = ? WHERE id = ?').run(createdAt, id);
};

/** A captured item — filed, never classified — stamped with the given createdAt. */
function captured(db: DatabaseSync, title: string, createdAt = at(0)): WorkItemWithRun {
	const w = createWorkItem({ title, spec: `Spec for ${title}: ${SPEC}` }, db);
	stamp(db, w.id, createdAt);
	return getWorkItemByPublicId(w.publicId, db)!;
}

/** A queued item, confirmed by hand against `feature` with no target. */
function queued(db: DatabaseSync, title: string, createdAt = at(0)): WorkItemWithRun {
	const w = createWorkItem({ title, spec: `Spec for ${title}: ${SPEC}` }, db);
	confirmClassification(w.publicId, 'feature', null, db);
	stamp(db, w.id, createdAt);
	return getWorkItemByPublicId(w.publicId, db)!;
}

const statusOf = (db: DatabaseSync, id: number): string =>
	String((db.prepare('SELECT status FROM work_items WHERE id = ?').get(id) as { status: string }).status);

const liveRunId = (db: DatabaseSync, workItemId: number): number =>
	Number(
		(db.prepare(`SELECT id FROM runs WHERE workItemId = ? AND status = 'running'`).get(workItemId) as { id: number }).id
	);

/** End a live run the way the executor settles it: done → done (leave-local), failed → failed, review → review. */
function settle(db: DatabaseSync, runId: number, status: 'done' | 'failed' | 'review'): void {
	const receipt =
		status === 'done'
			? { summary: 'cluster complete' }
			: status === 'failed'
				? { error: "node 'build' failed" }
				: { summary: 'paused' };
	finishRun(runId, { status, runId: status === 'failed' ? null : `cluster-${runId}`, receipt }, db);
}

interface HarnessOptions {
	/** Per-item proposals the kick answers with; anything else gets the sound proposal. */
	proposals?: Map<number, ClassificationProposal>;
	/** A kick of our own — for the single-flight test. */
	kick?: Kick;
	/** Lets the confirming call throw. */
	confirm?: () => void;
	/** The start refuses every item. */
	refuse?: boolean;
	intervalMs?: number;
}

function harness(o: HarnessOptions = {}) {
	const db = freshDb();
	const kicks: number[] = [];
	const confirms: Array<[number, string | null, string | null]> = [];
	const started: number[] = [];
	const errors: unknown[] = [];
	const proposals = o.proposals ?? new Map<number, ClassificationProposal>();
	const kick: Kick =
		o.kick ??
		(async (item) => {
			kicks.push(item.id);
			setItemStatus(item.id, 'classifying', db); // the real kick marks the item before its one-shot
			const p = proposals.get(item.id) ?? soundProposal();
			rememberProposal(item.id, p); // …and kickProposal remembers the answer
			return p;
		});
	const confirm: Confirm = (id, profile, target) => {
		if (o.confirm) return o.confirm();
		const { publicId } = db.prepare('SELECT publicId FROM work_items WHERE id = ?').get(id) as { publicId: string };
		confirmClassification(publicId, profile, target, db);
		confirms.push([id, profile, target]);
	};
	const start: Start = async (item) => {
		started.push(item.id);
		if (o.refuse) throw new Error('target project is not a directory: E:/gone');
		startRun(item.id, db); // what the real start does to the ledger
	};
	const processor = new InboxProcessor({
		database: db,
		kick,
		confirm,
		start,
		now: () => NOW,
		intervalMs: o.intervalMs,
		onError: (e) => errors.push(e)
	});
	return { db, processor, kicks, confirms, started, errors };
}

describe('InboxProcessor', () => {
	beforeEach(() => {
		clearProposals(); // the proposal store is module-level — nothing may leak between tests
	});
	afterEach(() => {
		vi.useRealTimers();
	});

	it('never starts while a live run holds the slot — whoever started it — and approves nothing', async () => {
		const { db, processor, started, kicks, confirms } = harness();
		const older = queued(db, 'Older', at(0));
		const newer = queued(db, 'Newer', at(2_000));
		const byHand = queued(db, 'Started by hand', at(3_000));
		const run = startRun(byHand.id, db); // a run the person started from the work page
		await processor.tick();
		expect(started).toEqual([]);
		expect(kicks).toEqual([]);
		expect(confirms).toEqual([]);
		expect(processor.getState()).toMatchObject({
			active: true,
			phase: 'running',
			currentPublicId: byHand.publicId,
			currentTitle: 'Started by hand',
			startedAt: run.startedAt,
			queueDepth: 2,
			lastTickAt: NOW,
			ticks: 1
		});
		// the run settles → the newest queued item goes; while it is live nothing starts behind it
		settle(db, run.id, 'done');
		await processor.tick();
		expect(started).toEqual([newer.id]);
		await processor.tick();
		expect(started).toEqual([newer.id]);
		expect(processor.getState()).toMatchObject({ phase: 'running', currentTitle: 'Newer' });
		expect(statusOf(db, older.id)).toBe('queued'); // still waiting behind the live run
	});

	it('kicks a captured item and auto-confirms a sound proposal — a known profile, no target — to queued in the same tick', async () => {
		const { db, processor, kicks, confirms } = harness();
		const item = captured(db, 'Fix the login button');
		await processor.tick();
		expect(kicks).toEqual([item.id]);
		expect(confirms).toEqual([[item.id, 'bugfix', null]]);
		expect(getWorkItemByPublicId(item.publicId, db)).toMatchObject({
			status: 'queued',
			profile: 'bugfix',
			targetProject: null
		});
		expect(getProposal(item.id)).toBeNull(); // forgotten with the confirm
		expect(processor.getState()).toMatchObject({
			active: true,
			phase: 'classifying',
			currentPublicId: item.publicId,
			currentTitle: 'Fix the login button',
			startedAt: NOW,
			queueDepth: 1,
			ticks: 1,
			lastTickAt: NOW,
			lastError: null
		});
		// No classified/queued Update (ADR-0012) — queueing is plumbing; the run's verdict is the milestone
		expect(db.prepare('SELECT COUNT(*) AS n FROM item_events').get()).toEqual({ n: 0 });
	});

	it('classifies newest first, one item per tick, then starts the newest queued item', async () => {
		const { db, processor, kicks, confirms, started } = harness();
		const older = captured(db, 'Older', at(0));
		const newer = captured(db, 'Newer', at(10_000));
		await processor.tick();
		expect(kicks).toEqual([newer.id]);
		await processor.tick();
		expect(kicks).toEqual([newer.id, older.id]);
		expect(confirms).toEqual([
			[newer.id, 'bugfix', null],
			[older.id, 'bugfix', null]
		]);
		expect(statusOf(db, older.id)).toBe('queued');
		await processor.tick();
		expect(started).toEqual([newer.id]); // the newest queued item, not the older one
		expect(processor.getState()).toMatchObject({
			active: true,
			phase: 'running',
			currentTitle: 'Newer',
			startedAt: NOW,
			queueDepth: 1,
			lastError: null
		});
	});

	it('a proposal that needs a pick stays classifying — urgent, never kicked again — and the queue moves on', async () => {
		const { db, processor, kicks, confirms, started } = harness({
			proposals: new Map([[1, pickProposal('pi did not answer within 60 s — pick a profile or try again')]])
		});
		const stuck = captured(db, 'Needs a pick', at(10_000));
		const ready = queued(db, 'Ready', at(0));
		await processor.tick();
		expect(kicks).toEqual([stuck.id]);
		expect(statusOf(db, stuck.id)).toBe('classifying');
		expect(confirms).toEqual([]);
		expect(needsPick(stuck.id)).toBe(true);
		await processor.tick();
		expect(kicks).toEqual([stuck.id]); // the remembered proposal keeps it out of the candidates
		expect(started).toEqual([ready.id]); // the stuck item never starves the queue
	});

	it('confirms a proposal the work page already remembered — no second one-shot', async () => {
		const { db, processor, kicks, confirms } = harness();
		const item = captured(db, 'Kicked from the capture form');
		setItemStatus(item.id, 'classifying', db);
		rememberProposal(item.id, { ...soundProposal(), profile: 'feature' });
		await processor.tick();
		expect(kicks).toEqual([]);
		expect(confirms).toEqual([[item.id, 'feature', null]]);
		expect(statusOf(db, item.id)).toBe('queued');
	});

	it('a confirm that throws parks the proposal with the error, records lastError, and is never retried', async () => {
		const { db, processor, kicks, errors } = harness({
			confirm: () => {
				throw new Error('target project is not a directory: E:/gone');
			}
		});
		const item = captured(db, 'Broken target');
		await processor.tick();
		expect(kicks).toEqual([item.id]);
		expect(statusOf(db, item.id)).toBe('classifying');
		expect(getProposal(item.id)).toMatchObject({
			profile: 'bugfix',
			error: 'could not auto-confirm: target project is not a directory: E:/gone'
		});
		expect(processor.getState().lastError).toBe('could not auto-confirm: target project is not a directory: E:/gone');
		expect(errors).toHaveLength(1);
		await processor.tick();
		expect(kicks).toEqual([item.id]); // parked: neither kicked nor confirmed again
		expect(errors).toHaveLength(1);
		expect(processor.getState().lastError).toBe('could not auto-confirm: target project is not a directory: E:/gone'); // shown until something else happens
	});

	it('the real confirm resolves the item by id and queues it through confirmClassification', async () => {
		const db = freshDb();
		const target = os.tmpdir(); // a real folder, so the confirm's own directory check passes
		const reg = registerProject({ name: 'tmp', path: target }, db); // the registry gates targets
		if (!reg.ok) throw new Error(reg.error);
		const item = createWorkItem({ title: 'Real confirm', spec: SPEC, targetProject: target }, db);
		setItemStatus(item.id, 'classifying', db);
		rememberProposal(item.id, { profile: 'bugfix', targetProject: target, rationale: 'seen in the text', error: null });
		const processor = new InboxProcessor({
			database: db,
			kick: async () => {
				throw new Error('no kick expected — the proposal is already remembered');
			},
			start: () => {}
		}); // no confirm: the default one
		await processor.tick();
		expect(getWorkItemByPublicId(item.publicId, db)).toMatchObject({
			status: 'queued',
			profile: 'bugfix',
			targetProject: target
		});
		expect(getProposal(item.id)).toBeNull();
	});

	it('starts only an untouched queued item: one with runs, one with a refusal note and one blocked by an unfinished target all wait', async () => {
		const { db, processor, started } = harness();
		// the dependent's target: classifying with a pick needed, so it is unfinished and itself not a candidate
		const target = captured(db, 'Target', at(50_000));
		setItemStatus(target.id, 'classifying', db);
		rememberProposal(target.id, pickProposal());
		const ran = queued(db, 'Ran before', at(40_000));
		const refused = queued(db, 'Refused before', at(30_000));
		const dependent = queued(db, 'Dependent', at(20_000));
		const eligible = queued(db, 'Ready', at(0)); // the oldest — every newer item must be excluded
		// ran: a failed run in the ledger, put back in the queue by hand, its note cleared
		const r = startRun(ran.id, db);
		finishRun(r.id, { status: 'failed', runId: null, receipt: { error: 'node build failed' } }, db);
		setItemStatus(ran.id, 'queued', db);
		setLastRunNote(ran.id, null, db);
		// refused: the processor (or the person) refused it once
		refuseRun(refused.id, 'target project is not a directory: E:/gone', db);
		// dependent: waits on the target
		setDependencies(dependent.publicId, [target.publicId], db);

		await processor.tick();
		expect(started).toEqual([eligible.id]);
		expect(processor.getState()).toMatchObject({
			active: true,
			phase: 'running',
			currentTitle: 'Ready',
			queueDepth: 0
		}); // ran, refused and dependent are the person's
		// the target finishes by hand → the dependent goes; ran and refused still wait for the person
		settle(db, liveRunId(db, eligible.id), 'done');
		setItemStatus(target.id, 'done', db);
		await processor.tick();
		expect(started).toEqual([eligible.id, dependent.id]);
	});

	it('a start that throws writes a "run refused: …" note, sets lastError, and the item drops out of the candidates', async () => {
		const { db, processor, started, errors } = harness({ refuse: true });
		const item = queued(db, 'Project vanished');
		await processor.tick();
		expect(started).toEqual([item.id]);
		expect(errors).toHaveLength(1);
		expect(errors[0]).toMatchObject({
			message: 'could not start "Project vanished": target project is not a directory: E:/gone'
		});
		expect(getWorkItemByPublicId(item.publicId, db)).toMatchObject({
			status: 'queued', // stays queued for the person
			lastRunNote: `${REFUSAL_PREFIX} target project is not a directory: E:/gone`
		});
		expect(processor.getState()).toMatchObject({
			active: false,
			phase: null,
			lastError: 'could not start "Project vanished": target project is not a directory: E:/gone'
		});
		await processor.tick();
		expect(started).toEqual([item.id]); // never retried — the person decides
	});

	it('idle when nothing is pending — active false, queueDepth 0, nothing kicked or started', async () => {
		const { db, processor, kicks, started } = harness();
		const done = queued(db, 'Done long ago');
		settle(db, startRun(done.id, db).id, 'done');
		const failed = queued(db, 'Failed by hand');
		settle(db, startRun(failed.id, db).id, 'failed');
		const atGate = queued(db, 'At the delivery gate');
		db.prepare('UPDATE work_items SET deliveryLevel = ? WHERE id = ?').run('pr', atGate.id);
		settle(db, startRun(atGate.id, db).id, 'done');
		const closed = queued(db, 'Closed by hand');
		setItemStatus(closed.id, 'dropped', db);
		expect([done, failed, atGate, closed].map((i) => statusOf(db, i.id))).toEqual([
			'done',
			'failed',
			'review',
			'dropped'
		]);
		await processor.tick();
		expect(processor.getState()).toEqual({
			started: false,
			active: false,
			currentPublicId: null,
			currentTitle: null,
			phase: null,
			queueDepth: 0,
			startedAt: null,
			lastTickAt: NOW,
			ticks: 1,
			lastError: null
		});
		expect(kicks).toEqual([]);
		expect(started).toEqual([]);
	});

	it('queueDepth counts both candidate sets — a needs-pick item is not owed', async () => {
		const { db, processor } = harness();
		const stuck = captured(db, 'Stuck on a pick');
		setItemStatus(stuck.id, 'classifying', db);
		rememberProposal(stuck.id, pickProposal());
		const fresh = captured(db, 'Fresh');
		const lost = captured(db, 'Lost its proposal on a restart');
		setItemStatus(lost.id, 'classifying', db); // no proposal remembered → a candidate again
		const ready = queued(db, 'Ready');
		const holder = queued(db, 'Started by hand');
		startRun(holder.id, db); // a live run holds the slot, so the state reports the depth without acting
		expect([fresh, lost, ready].map((i) => statusOf(db, i.id))).toEqual(['captured', 'classifying', 'queued']);
		await processor.tick();
		expect(processor.getState()).toMatchObject({
			active: true,
			phase: 'running',
			currentTitle: 'Started by hand',
			queueDepth: 3
		});
	});

	it('getState returns a copy — mutating it never reaches the processor', async () => {
		const { processor } = harness();
		await processor.tick();
		const s = processor.getState();
		s.active = true;
		s.ticks = 99;
		s.currentTitle = 'hacked';
		expect(processor.getState()).toMatchObject({ active: false, ticks: 1, currentTitle: null });
	});

	it('start()/stop() are idempotent: one immediate pass, then every interval, the timer unref’d, nothing after stop', async () => {
		vi.useFakeTimers();
		const handles: Array<{ hasRef: () => boolean }> = [];
		const fakeSetInterval = globalThis.setInterval;
		vi.spyOn(globalThis, 'setInterval').mockImplementation(((fn: () => void, ms?: number) => {
			const t = fakeSetInterval(fn, ms);
			handles.push(t as unknown as { hasRef: () => boolean });
			return t;
		}) as unknown as typeof setInterval);
		const { db, processor, started } = harness({ intervalMs: TICK_MS });
		queued(db, 'Ready');
		const tick = vi.spyOn(processor, 'tick');
		processor.start();
		expect(tick).toHaveBeenCalledTimes(1); // the first pass is immediate
		expect(processor.getState().started).toBe(true);
		expect(handles).toHaveLength(1);
		expect(handles[0].hasRef()).toBe(false); // unref'd — never keeps the process alive on its own
		await vi.advanceTimersByTimeAsync(3 * TICK_MS);
		expect(tick).toHaveBeenCalledTimes(4);
		processor.start(); // idempotent — no second timer
		await vi.advanceTimersByTimeAsync(TICK_MS);
		expect(tick).toHaveBeenCalledTimes(5);
		expect(handles).toHaveLength(1);
		processor.stop();
		expect(processor.getState()).toMatchObject({
			started: false,
			active: false,
			phase: null,
			currentTitle: null,
			ticks: 5,
			lastTickAt: NOW
		});
		await vi.advanceTimersByTimeAsync(5 * TICK_MS);
		expect(tick).toHaveBeenCalledTimes(5); // the interval is gone
		expect(() => processor.stop()).not.toThrow();
		expect(started).toEqual([1]);
	});

	it('single-flight: two concurrent ticks run the loop once', async () => {
		let release!: (p: ClassificationProposal) => void;
		const pending = new Promise<ClassificationProposal>((r) => (release = r));
		const { db, processor, kicks } = harness({
			kick: async (item) => {
				kicks.push(item.id);
				const p = await pending;
				rememberProposal(item.id, p);
				return p;
			}
		});
		captured(db, 'Slow one-shot');
		const first = processor.tick();
		const second = processor.tick();
		const third = processor.tick();
		expect(kicks).toEqual([1]); // the first tick is already awaiting its kick
		release(soundProposal());
		await Promise.all([first, second, third]);
		expect(kicks).toEqual([1]);
		expect(processor.getState().ticks).toBe(1);
		expect(statusOf(db, 1)).toBe('queued');
	});
});

describe('one cluster per working tree', () => {
	/** A queued item pinned to a registered project folder. */
	function queuedOn(db: DatabaseSync, title: string, project: string, createdAt = at(0)): WorkItemWithRun {
		registerProject({ name: `p-${title}`, path: project }, db);
		const w = createWorkItem({ title, spec: `Spec for ${title}: ${SPEC}` }, db);
		confirmClassification(w.publicId, 'feature', project, db);
		stamp(db, w.id, createdAt);
		return getWorkItemByPublicId(w.publicId, db)!;
	}

	it('a queued item on a busy project waits (skipped, NOT refused) until that run settles', async () => {
		const fs = await import('node:fs');
		const projA = fs.realpathSync(fs.mkdtempSync('p-a-')).replace(/\\/g, '/');
		const { db, processor, started } = harness();
		const olderA = queuedOn(db, 'Older on A', projA, at(0));
		const newerA = queuedOn(db, 'Newer on A', projA, at(2_000));

		await processor.tick(); // the cap is 1: the newest on A starts
		expect(started).toEqual([newerA.id]);
		expect(statusOf(db, newerA.id)).toBe('running');

		await processor.tick(); // the older on A shares the tree — it waits, nothing is written on it
		expect(started).toEqual([newerA.id]);
		expect(statusOf(db, olderA.id)).toBe('queued');
		expect(olderA.lastRunNote === null || getWorkItemByPublicId(olderA.publicId, db)!.lastRunNote === null).toBe(true);

		const runId = liveRunId(db, newerA.id);
		settle(db, runId, 'done'); // the tree frees up
		await processor.tick();
		expect(started).toEqual([newerA.id, olderA.id]);
		fs.rmSync(projA, { recursive: true, force: true });
	});

	it('different projects run in parallel once the cap allows them', async () => {
		const fs = await import('node:fs');
		const projA = fs.realpathSync(fs.mkdtempSync('p-a2-')).replace(/\\/g, '/');
		const projB = fs.realpathSync(fs.mkdtempSync('p-b-')).replace(/\\/g, '/');
		const { db, processor, started } = harness();
		setMaxConcurrentRuns(2, db); // two slots: two different trees may work at once
		const a = queuedOn(db, 'On A', projA, at(0));
		const b = queuedOn(db, 'On B', projB, at(2_000));

		await processor.tick();
		expect(started).toEqual([b.id]); // newest first
		await processor.tick();
		expect(started).toEqual([b.id, a.id]); // a different tree — not blocked by A's live run
		expect(statusOf(db, b.id)).toBe('running');
		expect(statusOf(db, a.id)).toBe('running');
		fs.rmSync(projA, { recursive: true, force: true });
		fs.rmSync(projB, { recursive: true, force: true });
	});
});
