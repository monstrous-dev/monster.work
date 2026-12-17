import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { DatabaseSync } from 'node:sqlite';
import type { AgentSessionEvent } from '@earendil-works/pi-coding-agent'; // types only — erased at runtime
import { approveItem, rejectItem } from './delivery';
import { setDefaultModel } from './model-settings';
import { setRunEventSink, type RunEventSink, type RunHandle } from './run-support';
import { resumeInterruptedPiRuns, serializeSession, startPiRun, startRunForItem, stopAllPiRuns, type PiRunDeps, type PiSessionFactory } from './pirun';
import { reconcileOrphanRuns } from './db';
import { saveWorkTypeSettings } from './work-types';
import { InboxProcessor } from './processor';
import { confirmClassification, createWorkItem, getRun, getWorkItemByPublicId } from './workitems';
import { registerProject } from './projects';
import { seedWorkTypeGraphs } from './seed';
import { freshDb, deltaEvent, BusyAwarePiSession, FakePiSession } from './testing';
import type { RunSummary, WorkItem, WorkItemWithRun } from '$lib/types';
import { vi as viCore } from 'vitest';

// ——— The pi-native run engine (pirun.ts), now walking the work type's GraphSpec ———
// The session factory is the seam: tests hand in a fake that answers in one turn per node, so no
// test ever touches the SDK's real session, a provider, or the network. The worker is ONE
// continuing session; every reviewer is a fresh-context session. The approval gate pauses the
// run at 'review'; the tests resume it through the REAL approve/reject API path (delivery.ts),
// which resolves the graph-gates registry the walker awaits. Everything settles from the walk's
// own evidence — the transcript is the receipt — and streams through the run-event sink
// (captured here, restored after each test).

describe('model resolution — type pick, then app default, then pi chooses', () => {
	/** A factory that records the model input every session build receives; the worker finishes one
	    turn, the two seeded reviewers PASS, and the walk parks at the approval gate — deterministically
	    past the worker AND reviewer factory calls. stopAllPiRuns settles the parked gate. */
	function modelRecordingFactory() {
		const models: (string | null)[] = [];
		const worker = new FakePiSession();
		worker.run = () => worker.finish('worked');
		const wf = walkerFactory(worker, passReviews());
		const factory: PiSessionFactory = async (input) => {
			models.push(input.model ?? null);
			return wf.factory(input);
		};
		return { models, factory };
	}

	it('the work-type model wins over the app default, and the run log names it', async () => {
		const d = freshDb();
		const item = queuedChore(d);
		saveWorkTypeSettings('chore', { model: 'prov/type-model' }, d);
		setDefaultModel('prov/settings-model', d);
		const { models, factory } = modelRecordingFactory();
		const { logs } = captureSink();
		const handle = startPiRun(item, { database: d, home: TMP, isReady: READY, createSession: factory });
		await until(() => getRun(handle.run.id, d)?.status === 'review');
		expect(models.length).toBeGreaterThanOrEqual(3); // worker + both reviewers
		expect(models.every((m) => m === 'prov/type-model')).toBe(true);
		expect(logs[0]).toBe('model: prov/type-model');
		// park → assert happens above; now approve across the (in-process) gate → delivery → done
		await until(() => getRun(handle.run.id, d)?.status === 'review'); // the walk parks before the decision means anything
		await approveItem(item.publicId, d);
		await handle.done;
	});

	it('an inheriting type falls to the settings default', async () => {
		const d = freshDb();
		const item = queuedChore(d);
		setDefaultModel('prov/settings-model', d);
		const { models, factory } = modelRecordingFactory();
		const { logs } = captureSink();
		const handle = startPiRun(item, { database: d, home: TMP, isReady: READY, createSession: factory });
		await until(() => getRun(handle.run.id, d)?.status === 'review');
		expect(models.every((m) => m === 'prov/settings-model')).toBe(true);
		expect(logs[0]).toBe('model: prov/settings-model');
		// park → assert happens above; now approve across the (in-process) gate → delivery → done
		await until(() => getRun(handle.run.id, d)?.status === 'review'); // the walk parks before the decision means anything
		await approveItem(item.publicId, d);
		await handle.done;
	});

	it('nothing set anywhere: the factory gets null and the log says pi default', async () => {
		const d = freshDb();
		const item = queuedChore(d);
		const { models, factory } = modelRecordingFactory();
		const { logs } = captureSink();
		const handle = startPiRun(item, { database: d, home: TMP, isReady: READY, createSession: factory });
		await until(() => getRun(handle.run.id, d)?.status === 'review');
		expect(models.every((m) => m === null)).toBe(true);
		expect(logs[0]).toBe('model: pi default');
		// park → assert happens above; now approve across the (in-process) gate → delivery → done
		await until(() => getRun(handle.run.id, d)?.status === 'review'); // the walk parks before the decision means anything
		await approveItem(item.publicId, d);
		await handle.done;
	});
});

let TMP = '';

beforeEach(() => {
	TMP = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'monster-pirun-')));
	viCore.clearAllMocks();
});

afterEach(() => {
	setRunEventSink(null);
	fs.rmSync(TMP, { recursive: true, force: true, maxRetries: 3 });
});

/** A queued chore item — chore seeds the pi engine AND the review-loop graph. A target must be a registered directory. */
function queuedChore(d: DatabaseSync, target: string | null = null): WorkItemWithRun {
	seedWorkTypeGraphs(d); // freshDb runs migrations only — the boot seeding happens here, like hooks.server.ts does at startup
	const w = createWorkItem(
		{
			title: 'Tidy the lint config',
			spec: 'Consolidate the lint config into one flat file and keep every rule. Verify with the project lint.'
		},
		d
	);
	if (target) {
		fs.mkdirSync(target, { recursive: true });
		registerProject({ name: 'pirun-proj', path: target }, d);
	}
	confirmClassification(w.publicId, 'chore', target, d);
	return getWorkItemByPublicId(w.publicId, d)!;
}

/** A tool event in pi's raw shape, for the run log's rendered lines. */
function toolEvent(kind: 'start' | 'end'): AgentSessionEvent {
	return {
		type: kind === 'start' ? 'tool_execution_start' : 'tool_execution_end',
		toolCallId: 't1',
		toolName: 'read',
		isError: false,
		args: { file_path: 'src/app.ts' },
		result: { content: [{ type: 'text', text: 'src/app.ts' }] }
	} as unknown as AgentSessionEvent;
}

/** The gate answer for tests that reach the session: pi can answer here. */
const READY = async (): Promise<boolean> => true;

function sessionWrap(s: FakePiSession, id: string, file?: string) {
	if (file) {
		fs.mkdirSync(path.dirname(file), { recursive: true });
		if (!fs.existsSync(file)) fs.writeFileSync(file, '');
	}
	return { session: s, sessionId: () => id, sessionFile: () => file ?? null };
}

/**
 * The walker factory: call 1 hands out the CONTINUING worker session; every later call pops a
 * FRESH reviewer session (the walker must never reuse the worker's context for a review). Every
 * system prompt is recorded — the brevity and spec tests read them.
 */
function walkerFactory(worker: FakePiSession, reviewers: FakePiSession[], workerId = 'sess-worker') {
	const systemPrompts: string[] = [];
	let n = 0;
	const factory: PiSessionFactory = async ({ systemPrompt }) => {
		systemPrompts.push(systemPrompt);
		if (n++ === 0) return sessionWrap(worker, workerId, path.join(TMP, 'worker.jsonl'));
		const i = n - 1;
		return sessionWrap(reviewers.shift()!, `sess-reviewer-${i}`, path.join(TMP, `reviewer-${i}.jsonl`));
	};
	return { systemPrompts, factory };
}

/** Poll until `fn()` is true — the walk pauses asynchronously, the tests wait for the parked row. */
async function until(fn: () => boolean, ms = 5_000): Promise<void> {
	const t0 = Date.now();
	while (!fn()) {
		if (Date.now() - t0 > ms) throw new Error('condition never became true');
		await new Promise((r) => setTimeout(r, 10));
	}
}

/** Capture the run-event sink the way hooks.server.ts wires it. */
function captureSink(): { logs: string[]; settled: RunSummary[] } {
	const logs: string[] = [];
	const settled: RunSummary[] = [];
	const sink: RunEventSink = {
		onRunLog: (_publicId, _runId, line) => logs.push(line),
		onRunSettled: (_publicId, run) => settled.push(run)
	};
	setRunEventSink(sink);
	return { logs, settled };
}

/** The review-loop seed, answered happy: both reviewers PASS, then the person approves. Each reviewer waits an index-staggered beat so parallel verdict lines survive the shared run-log rate limiter (~5/s). */
function passReviews(texts: string[] = ['PASS\nspec satisfied', 'PASS\nconventions respected']): FakePiSession[] {
	return texts.map((t, i) => {
		const s = new FakePiSession();
		s.run = async () => {
			await new Promise((r) => setTimeout(r, 220 + i * 250));
			s.finish(t);
		};
		return s;
	});
}

/** passReviews on busy-aware fakes: an overlapping prompt on any of these sessions fails the turn, exactly like pi. */
function busyReviews(texts: string[] = ['PASS\nspec satisfied', 'PASS\nconventions respected']): BusyAwarePiSession[] {
	return texts.map((t, i) => {
		const s = new BusyAwarePiSession();
		s.run = async () => {
			await new Promise((r) => setTimeout(r, 220 + i * 250));
			s.finish(t);
		};
		return s;
	});
}

describe('startPiRun — the graph walk (feature seed shape: worker → 2 reviewers → gate → delivery)', () => {
	it('walks to the approval pause, then approve → delivery → done; receipt carries the per-node ledger', async () => {
		const d = freshDb();
		const item = queuedChore(d);
		const worker = new FakePiSession();
		// a beat before the tool events: the model line owns the limiter's first slot, an instant emit would fold away
		worker.run = async (emit) => {
			await new Promise((r) => setTimeout(r, 220));
			emit(deltaEvent('Working…'));
			emit(toolEvent('start'));
			emit(toolEvent('end'));
			worker.finish('Consolidated the lint config; the project lint passes.');
		};
		const wf = walkerFactory(worker, passReviews());
		const { logs, settled } = captureSink();
		const handle = startPiRun(item, { database: d, home: TMP, isReady: READY, createSession: wf.factory });

		expect(handle.run.status).toBe('running');
		await until(() => getRun(handle.run.id, d)?.status === 'review'); // parked at the approval gate

		let parked = getRun(handle.run.id, d)!;
		expect(parked.receipt?.graphWalk?.currentNode).toBe('approve');
		expect(getWorkItemByPublicId(item.publicId, d)?.status).toBe('review');
		expect(handle.done).toBeInstanceOf(Promise); // the walk is still pending — nothing settled yet

		const outcome = await approveItem(item.publicId, d);
		expect(outcome.ok).toBe(true);
		const run = await handle.done;
		expect(run?.status).toBe('done');
		expect(getWorkItemByPublicId(item.publicId, d)?.status).toBe('done');

		// the receipt's node ledger: worker + both reviewers + the gate + delivery, sessionFiles on the sessions
		const nodes = run?.receipt?.nodes ?? [];
		expect(nodes.map((n) => n.key)).toEqual(['build', 'review-acceptance', 'review-code', 'approve', 'deliver']);
		expect(nodes[0]).toMatchObject({ kind: 'worker', label: 'pass', sessionFile: path.join(TMP, 'worker.jsonl') });
		expect(nodes[1]).toMatchObject({ kind: 'reviewer', verdict: 'PASS', sessionFile: path.join(TMP, 'reviewer-1.jsonl') });
		expect(nodes[2]).toMatchObject({ kind: 'reviewer', verdict: 'PASS', sessionFile: path.join(TMP, 'reviewer-2.jsonl') });
		expect(nodes[3]).toMatchObject({ kind: 'approval', verdict: 'approved' });
		expect(nodes.filter((n) => n.sessionFile)).toHaveLength(3);
		expect(run?.receipt?.graphWalk?.workerSessionId).toBe('sess-worker');
		expect(run?.receipt?.summary).toContain('Consolidated the lint config');
		expect(run?.receipt?.sessionId).toBe('sess-worker');

		// the live tail reads as a node-prefixed, scannable ledger — tool lines carry the file; the
		// parallel reviewer verdicts survive because the fakes stagger their turns (the rate limiter
		// folds lines closer than ~5/s, which is exactly its contract)
		expect(logs[0]).toBe('model: pi default'); // the run names its model before anything else
		expect(logs[1]).toBe('[build] ▶ read src/app.ts');
		expect(logs.some((l) => l.includes('[review-acceptance] PASS'))).toBe(true);
		expect(logs.some((l) => l.includes('[review-code] PASS'))).toBe(true);
		// the workbench outcome moment fired exactly once, for the final settle
		expect(settled).toHaveLength(1);
		expect(settled[0].id).toBe(run?.id);
		// every session is disposed once the walk is over
		await until(() => worker.dispose.mock.calls.length > 0);
	});

	it('prompts the worker with the composed spec in its system prompt (+ brevity) and the entry task as the first turn', async () => {
		const d = freshDb();
		const dir = path.join(TMP, 'proj');
		fs.mkdirSync(dir);
		const item = queuedChore(d, dir);
		const worker = new FakePiSession();
		worker.run = () => worker.finish('done');
		const wf = walkerFactory(worker, [...passReviews(), ...passReviews()]);
		const handle = startPiRun(item, { database: d, home: TMP, isReady: READY, createSession: wf.factory });
		await until(() => worker.calls.includes('prompt'));
		const system = wf.systemPrompts[0];
		expect(system).toContain('Tidy the lint config');
		expect(system).toContain('## Target project');
		expect(system).toContain(`<!-- monster.work work item ${item.publicId} -->`);
		expect(system).toContain('Brevity contract'); // the user's brevity requirement lives in the pi prompt ONLY
		expect(system).not.toContain('closing JSON result block'); // the settlement head is gone from the pi prompt
		expect(system).not.toContain('Settlement contract');
		// the first turn is the entry node's task, not the whole spec again
		expect(worker.prompts[0][0]).toContain('== TASK: Do the chore / refactor ==');
		expect(worker.prompts[0][0]).not.toContain('Settlement contract');
		// clean up: the walk would otherwise sit parked at the gate forever
		// park → assert happens above; now approve across the (in-process) gate → delivery → done
		await until(() => getRun(handle.run.id, d)?.status === 'review'); // the walk parks before the decision means anything
		await approveItem(item.publicId, d);
		await handle.done;
	});

	it('a repair loop: REJECT → the worker is re-prompted with the rejections verbatim → second review PASS → done', async () => {
		const d = freshDb();
		const item = queuedChore(d);
		const worker = new FakePiSession();
		worker.run = () => worker.finish('work text');
		const rejecting = new FakePiSession();
		// a beat before answering: the model line owns the limiter's first slot, so an instant verdict would fold away
		rejecting.run = async () => {
			await new Promise((r) => setTimeout(r, 220));
			rejecting.finish('REJECT\nthe fix misses the empty-config edge case');
		};
		// 4 reviewer sessions: round 1 (REJECT + PASS) and round 2 (both PASS)
		const wf = walkerFactory(worker, [rejecting, ...passReviews(['PASS\nok now', 'PASS\nfixed and verified', 'PASS\nclean'])]);
		const { logs } = captureSink();
		const handle = startPiRun(item, { database: d, home: TMP, isReady: READY, createSession: wf.factory });
		await until(() => getRun(handle.run.id, d)?.status === 'review');

		// the worker was re-prompted in the SAME continuing session, with the rejection verbatim
		expect(worker.prompts).toHaveLength(2);
		expect(worker.prompts[1][0]).toContain('== REPAIR REQUEST (repair loop 1 of 2) ==');
		expect(worker.prompts[1][0]).toContain('the fix misses the empty-config edge case');
		expect(worker.prompts[1][0]).toContain('Fix the issues and re-run your checks.');
		expect(logs.some((l) => l.includes('[review-acceptance] REJECT'))).toBe(true);

		await until(() => getRun(handle.run.id, d)?.status === 'review'); // the walk parks before the decision means anything
		await approveItem(item.publicId, d);
		const run = await handle.done;
		expect(run?.status).toBe('done');
		const nodes = run?.receipt?.nodes ?? [];
		expect(nodes[1]).toMatchObject({ key: 'review-acceptance', verdict: 'REJECT' });
		expect(nodes[3]).toMatchObject({ key: 'build', loops: 1 }); // the re-entry ran at loop 1
		expect(run?.receipt?.graphWalk?.loops).toBe(1);
	});

	it('the cap force-advances: rejections past maxRepairLoops reach the approval gate with the note', async () => {
		const d = freshDb();
		const item = queuedChore(d);
		const worker = new FakePiSession();
		worker.run = () => worker.finish('work text');
		const reviewers: FakePiSession[] = [];
		for (let i = 0; i < 6; i++) {
			const s = new FakePiSession();
			s.run = () => s.finish(i % 2 === 0 ? 'REJECT\nstill broken' : 'PASS\nfine');
			reviewers.push(s);
		}
		const wf = walkerFactory(worker, reviewers);
		captureSink();
		const handle = startPiRun(item, { database: d, home: TMP, isReady: READY, createSession: wf.factory });
		await until(() => getRun(handle.run.id, d)?.status === 'review');
		const parked = getRun(handle.run.id, d)!;
		expect(parked.receipt?.graphWalk?.loops).toBe(2);
		expect(parked.receipt?.graphWalk?.notes?.[0]).toContain('forced advance after 2 repair loops');
		expect(parked.receipt?.graphWalk?.notes?.[0]).toContain('still broken');
		expect(parked.receipt?.summary).toContain('forced advance after 2 repair loops'); // the approval prompt carries it too

		await until(() => getRun(handle.run.id, d)?.status === 'review'); // the walk parks before the decision means anything
		await approveItem(item.publicId, d);
		const run = await handle.done;
		expect(run?.status).toBe('done');
		const forced = (run?.receipt?.nodes ?? []).find((n) => n.verdict === 'REJECT (forced advance)');
		expect(forced).toMatchObject({ kind: 'reviewer', label: 'pass' });
	});

	it('two same-round rejections prompt the worker ONCE, sequentially — the "already processing" regression', async () => {
		const d = freshDb();
		const item = queuedChore(d);
		// BusyAware: an overlapping prompt on this session rejects, exactly like pi — the old walker
		// composed [build, build] here (each same-round advance reports the repair sink) and the
		// second concurrent prompt failed the run with "Agent is already processing".
		const worker = new BusyAwarePiSession();
		worker.run = () => worker.finish('work text');
		const rejectA = new FakePiSession();
		rejectA.run = () => rejectA.finish('REJECT\nthe edge case is unhandled');
		const rejectB = new FakePiSession();
		rejectB.run = () => rejectB.finish('REJECT\nnaming breaks the convention');
		// round 1: BOTH reviewers REJECT (the bug's exact trigger); round 2: both PASS
		const wf = walkerFactory(worker, [rejectA, rejectB, ...busyReviews(['PASS\nfixed', 'PASS\nverified'])]);
		captureSink();
		const handle = startPiRun(item, { database: d, home: TMP, isReady: READY, createSession: wf.factory });
		await until(() => {
			const status = getRun(handle.run.id, d)?.status;
			if (status === 'failed') throw new Error('the walk double-prompted the worker and settled failed');
			return status === 'review';
		});

		// exactly ONE re-prompt, carrying BOTH same-round rejections — not two concurrent prompts
		expect(worker.prompts).toHaveLength(2);
		expect(worker.prompts[1][0]).toContain('== REPAIR REQUEST (repair loop 1 of 2) ==');
		expect(worker.prompts[1][0]).toContain('the edge case is unhandled');
		expect(worker.prompts[1][0]).toContain('naming breaks the convention');

		await until(() => getRun(handle.run.id, d)?.status === 'review'); // the walk parks before the decision means anything
		await approveItem(item.publicId, d);
		const run = await handle.done;
		expect(run?.status).toBe('done');
		expect(String(run?.receipt?.error ?? '')).not.toContain('already processing');
		expect(worker.calls.filter((c) => c === 'prompt')).toEqual(['prompt', 'prompt']); // sequential turns, no overlap
	});

	it('the feature walk prompts every session strictly sequentially: worker → both reviewers PASS → approve → deliver', async () => {
		const d = freshDb();
		const item = queuedChore(d);
		// every session is busy-aware: any overlapping prompt anywhere in the walk fails the run
		const worker = new BusyAwarePiSession();
		worker.run = () => worker.finish('worked the spec');
		const reviewers = busyReviews();
		const wf = walkerFactory(worker, reviewers);
		captureSink();
		const handle = startPiRun(item, { database: d, home: TMP, isReady: READY, createSession: wf.factory });
		await until(() => getRun(handle.run.id, d)?.status === 'review');
		expect(worker.prompts).toHaveLength(1); // the worker session saw exactly one turn

		await until(() => getRun(handle.run.id, d)?.status === 'review'); // the walk parks before the decision means anything
		await approveItem(item.publicId, d);
		const run = await handle.done;
		expect(run?.status).toBe('done');
		expect((run?.receipt?.nodes ?? []).map((n) => n.key)).toEqual(['build', 'review-acceptance', 'review-code', 'approve', 'deliver']);
		// each reviewer session received exactly its one prompt — no session was shared or re-prompted
		for (const [i, s] of reviewers.entries()) {
			expect(s.prompts).toHaveLength(1);
			expect(s.calls.filter((c) => c === 'prompt')).toEqual(['prompt']);
			void i;
		}
	});

	it('a rejection at the gate settles the run failed with the person\'s note', async () => {
		const d = freshDb();
		const item = queuedChore(d);
		const worker = new FakePiSession();
		worker.run = () => worker.finish('work text');
		const wf = walkerFactory(worker, passReviews());
		captureSink();
		const handle = startPiRun(item, { database: d, home: TMP, isReady: READY, createSession: wf.factory });
		await until(() => getRun(handle.run.id, d)?.status === 'review');

		const outcome = await rejectItem(item.publicId, 'wrong approach entirely', d);
		expect(outcome.ok).toBe(true);
		const run = await handle.done;
		expect(run?.status).toBe('failed');
		expect(String(run?.receipt?.error)).toContain('wrong approach entirely');
		expect(getWorkItemByPublicId(item.publicId, d)).toMatchObject({ status: 'failed', lastRunNote: 'wrong approach entirely' });
		expect((run?.receipt?.nodes ?? []).find((n) => n.kind === 'approval')).toMatchObject({ verdict: 'rejected' });
	});

	it('a reviewer with no verdict line routes as REJECT (fail-closed) with a note', async () => {
		const d = freshDb();
		const item = queuedChore(d);
		const worker = new FakePiSession();
		worker.run = () => worker.finish('work text');
		const silent = new FakePiSession();
		silent.run = () => silent.finish('looks fine to me, ship it');
		const wf = walkerFactory(worker, [silent, ...passReviews(['PASS\nok', 'PASS\nok']), ...passReviews()]);
		captureSink();
		const handle = startPiRun(item, { database: d, home: TMP, isReady: READY, createSession: wf.factory });
		await until(() => getRun(handle.run.id, d)?.status === 'review');
		await until(() => getRun(handle.run.id, d)?.status === 'review'); // the walk parks before the decision means anything
		await approveItem(item.publicId, d);
		const run = await handle.done;
		const silentNode = (run?.receipt?.nodes ?? [])[1];
		expect(silentNode).toMatchObject({ verdict: 'REJECT', note: 'no PASS/REJECT verdict line found — routed as REJECT (fail-closed)' });
	});

	it('thinking events never reach the live tail; tool calls render as one short line', async () => {
		const d = freshDb();
		const item = queuedChore(d);
		const worker = new FakePiSession();
		worker.run = (emit) => {
			emit({
				type: 'message_update',
				assistantMessageEvent: { type: 'thinking_delta', delta: 'SECRET-THOUGHT-TEXT' }
			} as unknown as AgentSessionEvent);
			emit(toolEvent('start'));
			worker.finish('done');
		};
		const wf = walkerFactory(worker, passReviews());
		const { logs } = captureSink();
		const handle = startPiRun(item, { database: d, home: TMP, isReady: READY, createSession: wf.factory });
		await until(() => getRun(handle.run.id, d)?.status === 'review');
		await until(() => getRun(handle.run.id, d)?.status === 'review'); // the walk parks before the decision means anything
		await approveItem(item.publicId, d);
		await handle.done;
		expect(logs.some((l) => l.includes('SECRET-THOUGHT-TEXT'))).toBe(false);
	});
});

describe('serializeSession — the sequential-prompt guarantee', () => {
	it('a prompt issued while another is in flight queues behind it — never rejected with "already processing"', async () => {
		const fake = new BusyAwarePiSession(); // rejects overlapping prompts, exactly like pi
		let release!: () => void;
		let released = false;
		fake.run = () => {
			if (released) return void fake.finish('second answer'); // the queued turn finishes instantly
			return new Promise<void>((resolve) => {
				release = () => {
					released = true;
					resolve();
				};
			});
		};
		const guarded = serializeSession(fake);
		const p1 = guarded.prompt('first');
		await until(() => fake.prompts.length === 1); // the first turn is live
		const p2 = guarded.prompt('second'); // issued mid-turn: must queue, not overlap
		expect(fake.prompts).toHaveLength(1); // only the first turn is live
		release();
		await Promise.all([p1, p2]);
		expect(fake.prompts.map((p) => p[0])).toEqual(['first', 'second']); // both ran, strictly in order
		expect(fake.prompts[0][1]?.streamingBehavior).toBeUndefined(); // the happy path queues nothing
	});

	it('pi reporting busy gates the prompt until the session is idle', async () => {
		const fake = new FakePiSession();
		fake.run = () => fake.finish('ok');
		let streaming = true;
		Object.defineProperty(fake, 'isStreaming', { get: () => streaming });
		const guarded = serializeSession(fake);
		const p = guarded.prompt('first turn');
		expect(fake.prompts).toHaveLength(0); // gated — pi still shows an active run
		streaming = false;
		await p;
		expect(fake.prompts).toHaveLength(1);
	});

	it('a re-entry into a still-active turn aborts first, then awaits idle', async () => {
		const fake = new FakePiSession();
		let streaming = false;
		Object.defineProperty(fake, 'isStreaming', { get: () => streaming });
		let release!: () => void;
		let released = false;
		fake.run = () => {
			if (released) return void fake.finish('repair done'); // a later prompt finishes instantly
			return new Promise<void>((resolve) => {
				release = () => {
					released = true;
					resolve();
				};
			});
		};
		const guarded = serializeSession(fake);
		const p1 = guarded.prompt('first turn');
		await until(() => fake.prompts.length === 1);
		const p2 = guarded.prompt('repair turn'); // the worker's re-prompt
		streaming = true; // pi still shows the previous run active when the re-entry is due
		release();
		await until(() => fake.aborted === 1); // abort-then-await, never prompt into a live turn
		expect(fake.prompts).toHaveLength(1); // the re-prompt has not gone out mid-turn
		streaming = false;
		await Promise.all([p1, p2]);
		expect(fake.prompts.map((p) => p[0])).toEqual(['first turn', 'repair turn']);
	});

	it('pi refusing mid-run queues the prompt as a followUp instead of failing the run', async () => {
		const fake = new FakePiSession();
		fake.run = () => fake.finish('queued answer');
		// the flag lied: no isStreaming observable, yet pi refuses as mid-run — the gate could not know
		const realPrompt = fake.prompt.bind(fake);
		fake.prompt = async (text, options) => {
			if (!options?.streamingBehavior) {
				throw new Error("Agent is already processing. Specify streamingBehavior ('steer' or 'followUp') to queue the message.");
			}
			await realPrompt(text, options);
		};
		const guarded = serializeSession(fake);
		await guarded.prompt('first turn'); // must resolve — queued as a followUp, not failed
		expect(fake.prompts).toHaveLength(1);
		expect(fake.prompts[0][1]?.streamingBehavior).toBe('followUp');
	});

	it('abort and dispose pass through to the real session', async () => {
		const fake = new FakePiSession();
		const guarded = serializeSession(fake);
		await guarded.abort();
		guarded.dispose();
		expect(fake.aborted).toBe(1);
		expect(fake.dispose).toHaveBeenCalledTimes(1);
	});
});

describe('startPiRun — script nodes on a custom graph (generic spec pickup, not the seed shape)', () => {
	/** worker → script → reviewer → delivery, with the script's reject looping to the worker. Installed as chore graph v2 on top of the seeded v1. */
	function installChainGraph(d: DatabaseSync, scriptLine: string): void {
		const now = '2026-12-17T00:00:00.000Z';
		const spec = {
			nodes: [
				{ key: 'build', kind: 'worker', title: 'Do the work' },
				{ key: 'check', kind: 'script', title: 'Run checks', instructions: scriptLine },
				{ key: 'review', kind: 'reviewer', title: 'Review' },
				{ key: 'deliver', kind: 'delivery', title: 'Deliver' }
			],
			edges: [
				{ from: 'build', to: 'check' },
				{ from: 'check', to: 'build', on: 'reject' },
				{ from: 'check', to: 'review', on: 'pass' },
				{ from: 'review', to: 'deliver' }
			],
			bounds: { maxRepairLoops: 2 },
			delivery: 'leave-local'
		};
		const v = d
			.prepare('INSERT INTO graph_versions (typeKey, version, spec, note, createdAt, updatedAt) VALUES (?, 2, ?, ?, ?, ?)')
			.run('chore', JSON.stringify(spec), 'test', now, now);
		d.prepare('UPDATE work_type_graphs SET currentVersionId = ? WHERE key = ?').run(Number(v.lastInsertRowid), 'chore');
	}

	it('a passing script node runs the command in the target project and the walk settles done without a gate', async () => {
		const d = freshDb();
		const dir = path.join(TMP, 'proj');
		fs.mkdirSync(dir);
		seedWorkTypeGraphs(d); // the chain must exist BEFORE the item is classified — classification pins the graph version
		installChainGraph(d, 'node -e process.exit(0)');
		const item = queuedChore(d, dir);
		const worker = new FakePiSession();
		worker.run = () => worker.finish('work done');
		const reviewer = new FakePiSession();
		reviewer.run = () => reviewer.finish('PASS\nfine');
		const wf = walkerFactory(worker, [reviewer]);
		const { logs } = captureSink();
		const run = await startPiRun(item, { database: d, home: TMP, isReady: READY, createSession: wf.factory, timeoutMs: 120_000 }).done;
		// no approval node in the graph → the walk settles done on its own (leave-local delivery)
		expect(run?.status).toBe('done');
		expect(getWorkItemByPublicId(item.publicId, d)?.status).toBe('done');
		const nodes = run?.receipt?.nodes ?? [];
		expect(nodes.map((n) => n.key)).toEqual(['build', 'check', 'review', 'deliver']);
		expect(nodes[1]).toMatchObject({ kind: 'script', label: 'pass', exitCode: 0 });
		// the model line owns the limiter's first slot and the whole check turn lands inside its 200ms window — the run-log
		// lines fold into a (+N lines) marker and the receipt node below is the evidence
		expect(logs[0]).toBe('model: pi default');
		expect(nodes[3].note).toContain('leave-local');
	});

	it('a failing script node routes reject into the repair loop; the worker re-prompt carries the exit', async () => {
		const d = freshDb();
		const dir = path.join(TMP, 'proj');
		fs.mkdirSync(dir);
		seedWorkTypeGraphs(d); // the chain must exist BEFORE the item is classified — classification pins the graph version
		installChainGraph(d, 'node -e process.exit(3)');
		const item = queuedChore(d, dir);
		const worker = new FakePiSession();
		worker.run = () => worker.finish('work done');
		const reviewer = new FakePiSession();
		reviewer.run = () => reviewer.finish('PASS\nfine');
		const wf = walkerFactory(worker, [reviewer]);
		captureSink();
		const run = await startPiRun(item, { database: d, home: TMP, isReady: READY, createSession: wf.factory, timeoutMs: 120_000 }).done;
		// exit 3 twice exhausts maxRepairLoops: loop 1, then the cap forces the advance
		expect(run?.status).toBe('done');
		expect(worker.prompts[1][0]).toContain('== REPAIR REQUEST (repair loop 1 of 2) ==');
		expect(worker.prompts[1][0]).toContain('exit 3');
		const nodes = run?.receipt?.nodes ?? [];
		expect(nodes[1]).toMatchObject({ kind: 'script', label: 'reject', exitCode: 3 });
		expect((run?.receipt?.graphWalk?.notes ?? []).some((n) => n.includes('forced advance'))).toBe(true);
	});
});

describe('startPiRun — failures keep their phase-1 honesty', () => {
	it('a provider failure on the worker settles failed with the error', async () => {
		const d = freshDb();
		const item = queuedChore(d);
		const worker = new FakePiSession();
		worker.run = (emit) => {
			emit(deltaEvent('trying'));
			worker.finish('', 'provider exploded');
		};
		const wf = walkerFactory(worker, []);
		const run = await startPiRun(item, { database: d, home: TMP, isReady: READY, createSession: wf.factory }).done;
		expect(run?.status).toBe('failed');
		expect(run?.receipt).toMatchObject({ error: 'provider exploded', engine: 'pi' });
		expect(getWorkItemByPublicId(item.publicId, d)?.status).toBe('failed');
		expect(run?.receipt?.nodes?.[0]).toMatchObject({ key: 'build', kind: 'worker' });
	});

	it('the walk writes the durable pi log the /logs tail reads', async () => {
		const d = freshDb();
		const item = queuedChore(d);
		const worker = new FakePiSession();
		const wf = walkerFactory(worker, passReviews());
		const itemsDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pirun-pilog-'));
		const handle = startPiRun(item, {
			database: d,
			home: TMP,
			isReady: READY,
			createSession: wf.factory,
			itemsDir
		});
		await until(() => getRun(handle.run.id, d)?.status === 'review'); // the walk parked at your gate
		const piLog = path.join(itemsDir, item.publicId, `run-${handle.run.id}.pilog.txt`);
		const text = fs.readFileSync(piLog, 'utf8');
		expect(text).toContain('model:');
		// the reviewers' verdict lines carry the node prefix — the walk's scannable ledger
		expect(text).toContain('[review-acceptance]');
		expect(text).toContain('PASS');
		// park → assert happens above; now approve across the (in-process) gate → delivery → done
		await until(() => getRun(handle.run.id, d)?.status === 'review'); // the walk parks before the decision means anything
		await approveItem(item.publicId, d);
		await handle.done;
		fs.rmSync(itemsDir, { recursive: true, force: true });
	});

	it('pi unable to answer settles failed before any session is built', async () => {
		const d = freshDb();
		const item = queuedChore(d);
		const worker = new FakePiSession();
		const run = await startPiRun(item, {
			database: d,
			home: TMP,
			isReady: async () => false,
			createSession: walkerFactory(worker, []).factory
		}).done;
		expect(run?.status).toBe('failed');
		expect(String(run?.receipt?.error)).toContain('pi is not authenticated');
		expect(worker.calls).toEqual([]); // no session was ever touched
	});

	it('a target that is not a directory fails with the target error', async () => {
		const d = freshDb();
		const gone = path.join(TMP, 'gone');
		const item = queuedChore(d, gone);
		fs.rmSync(gone, { recursive: true, force: true });
		const worker = new FakePiSession();
		const run = await startPiRun(item, {
			database: d,
			home: TMP,
			isReady: READY,
			createSession: walkerFactory(worker, []).factory
		}).done;
		expect(run?.status).toBe('failed');
		expect(String(run?.receipt?.error)).toContain('target project is not a directory');
	});
});

describe('startPiRun — the timeout ceiling', () => {
	it('aborts the active session and settles failed with the ceiling sentence; no stdout rope involved', async () => {
		const d = freshDb();
		const item = queuedChore(d);
		const worker = new FakePiSession();
		let release!: () => void;
		worker.run = () =>
			new Promise<void>((resolve) => {
				release = resolve;
			});
		const realAbort = worker.abort.bind(worker);
		worker.abort = async () => {
			await realAbort();
			release();
		};
		const run = await startPiRun(item, {
			database: d,
			home: TMP,
			isReady: READY,
			timeoutMs: 30,
			createSession: walkerFactory(worker, [], 'sess-to').factory
		}).done;
		expect(run?.status).toBe('failed');
		expect(String(run?.receipt?.error)).toMatch(/^timed out after \d+ min$/);
		expect(String(run?.receipt?.sessionId)).toBe('sess-to');
		expect(worker.aborted).toBe(1);
		expect(getWorkItemByPublicId(item.publicId, d)?.status).toBe('failed');
	});

	it('stopAllPiRuns settles nothing — a parked gate survives the restart and approves across it', async () => {
		const d = freshDb();
		const item = queuedChore(d);
		const worker = new FakePiSession();
		worker.run = () => worker.finish('work text');
		const handle = startPiRun(item, {
			database: d,
			home: TMP,
			isReady: READY,
			timeoutMs: 60_000,
			createSession: walkerFactory(worker, passReviews()).factory
		});
		await until(() => getRun(handle.run.id, d)?.status === 'review'); // parked at the gate
		stopAllPiRuns('server shutdown'); // aborts sessions, settles NOTHING
		expect(getRun(handle.run.id, d)?.status).toBe('review'); // the parked gate survives
		expect(reconcileOrphanRuns(d)).toBe(0); // the boot leaves it parked for the person
		await approveItem(item.publicId, d); // the person approves across the restart
		await handle.done; // the walk resumes at delivery and settles done
		expect(getRun(handle.run.id, d)?.status).toBe('done');
		expect(getWorkItemByPublicId(item.publicId, d)?.status).toBe('done');
	});

	it('the boot resume continues a pi walk interrupted mid-work', async () => {
		const d = freshDb();
		const item = queuedChore(d, path.join(TMP, 'resume-proj'));
		fs.mkdirSync(path.join(TMP, 'resume-proj'), { recursive: true });
		const worker = new FakePiSession();
		worker.sessionFile = path.join(TMP, 'resume-proj', 'worker.jsonl');
		fs.writeFileSync(worker.sessionFile, '{}');
		const sessionFile = worker.sessionFile;
		const outcomes = [{ key: 'build', kind: 'worker', label: 'pass', loops: 0 }];
		const receipt = JSON.stringify({
			engine: 'pi',
			nodes: outcomes,
			graphWalk: { currentNode: 'build', loops: 0, notes: [], outcomes, workerSessionId: 'w1', workerSessionFile: sessionFile }
		});
		d.prepare(
			`INSERT INTO runs (id, workItemId, runId, status, receipt, startedAt) VALUES (19, ?, NULL, 'running', ?, ?)`
		).run(item.id, receipt, new Date().toISOString());

		const resumed = resumeInterruptedPiRuns(d, {
			database: d,
			home: TMP,
			isReady: READY,
			createSession: walkerFactory(worker, passReviews()).factory
		});
		expect(resumed).toBe(1);
		await until(() => {
			const s = String(d.prepare('SELECT status FROM runs WHERE id = 19').get()?.status);
			return s === 'review' || s === 'done';
		}, 10_000);
		await approveItem(item.publicId, d);
		await until(() => String(d.prepare('SELECT status FROM runs WHERE id = 19').get()?.status) === 'done', 10_000);
		expect(getWorkItemByPublicId(item.publicId, d)?.status).toBe('done');
	});
});

describe('engine dispatch', () => {
	it('startRunForItem always starts the pi run, whatever the work type', () => {
		const d = freshDb();
		const chore = queuedChore(d);
		const defaultItem = (() => {
			const w = createWorkItem({ title: 'Sort it out', spec: 'A spec long enough to pass validation.' }, d);
			confirmClassification(w.publicId, 'default', null, d);
			return getWorkItemByPublicId(w.publicId, d)!;
		})();
		const startPi = vi.fn((item: WorkItem, deps?: PiRunDeps): RunHandle => {
			void item;
			void deps;
			return { run: { id: 1 } as RunSummary, done: Promise.resolve(null) };
		});

		startRunForItem(chore, { database: d, startPi });
		expect(startPi).toHaveBeenCalledTimes(1);
		expect(startPi.mock.calls[0][0].publicId).toBe(chore.publicId);

		startRunForItem(defaultItem, { database: d, startPi });
		expect(startPi).toHaveBeenCalledTimes(2);
		expect(startPi.mock.calls[1][0].publicId).toBe(defaultItem.publicId);
	});

	it('the real processor dispatches a queued chore item to the pi engine gate: pi unable to answer refuses the run', async () => {
		const d = freshDb();
		const item = queuedChore(d);
		const processor = new InboxProcessor({
			database: d,
			kick: async () => {
				throw new Error('no kick in this test');
			}
		});
		// defaultStart takes the pi branch, asks piReady — which
		// answers false on an empty test home — and the refusal lands on the item, not a run row.
		await processor.tick();
		const after = getWorkItemByPublicId(item.publicId, d);
		expect(after?.lastRunNote).toContain('pi is not authenticated');
		const runs = d.prepare('SELECT COUNT(*) AS n FROM runs').get() as { n: number };
		expect(runs.n).toBe(0);
	});
});
