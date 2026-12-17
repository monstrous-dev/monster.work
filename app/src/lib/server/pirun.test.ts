import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { DatabaseSync } from 'node:sqlite';
import type { AgentSessionEvent } from '@earendil-works/pi-coding-agent'; // types only — erased at runtime
import { approveItem, rejectItem } from './delivery';
import { setDefaultModel } from './model-settings';
import { setRunEventSink, type RunEventSink, type RunHandle } from './zeroshot';
import { engineForItem, startPiRun, startRunForItem, stopAllPiRuns, type PiRunDeps, type PiSessionFactory } from './pirun';
import { saveWorkTypeSettings } from './work-types';
import { InboxProcessor } from './processor';
import { confirmClassification, createWorkItem, getRun, getWorkItemByPublicId } from './workitems';
import { registerProject } from './projects';
import { seedWorkTypeGraphs } from './seed';
import { freshDb, deltaEvent, FakePiSession } from './testing';
import type { RunSummary, WorkItem, WorkItemWithRun } from '$lib/types';
import { vi as viCore } from 'vitest';

// ——— The pi-native run engine (pirun.ts), now walking the work type's GraphSpec ———
// The session factory is the seam: tests hand in a fake that answers in one turn per node, so no
// test ever touches the SDK's real session, a provider, or the network. The worker is ONE
// continuing session; every reviewer is a fresh-context session. The approval gate pauses the
// run at 'review'; the tests resume it through the REAL approve/reject API path (delivery.ts),
// which resolves the graph-gates registry the walker awaits. Everything settles from the walk's
// own evidence — the transcript is the receipt — and streams through the same run-event sink
// zeroshot uses (captured here, restored after each test).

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
		stopAllPiRuns('test end');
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
		stopAllPiRuns('test end');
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
		stopAllPiRuns('test end');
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
		expect(system).not.toContain('closing JSON result block'); // zeroshot's settlement head is gone from the pi prompt
		expect(system).not.toContain('Settlement contract');
		// the first turn is the entry node's task, not the whole spec again
		expect(worker.prompts[0][0]).toContain('== TASK: Do the chore / refactor ==');
		expect(worker.prompts[0][0]).not.toContain('Settlement contract');
		// clean up: the walk would otherwise sit parked at the gate forever
		stopAllPiRuns('test end');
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

		await approveItem(item.publicId, d);
		const run = await handle.done;
		expect(run?.status).toBe('done');
		const forced = (run?.receipt?.nodes ?? []).find((n) => n.verdict === 'REJECT (forced advance)');
		expect(forced).toMatchObject({ kind: 'reviewer', label: 'pass' });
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
		await approveItem(item.publicId, d);
		await handle.done;
		expect(logs.some((l) => l.includes('SECRET-THOUGHT-TEXT'))).toBe(false);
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

	it('stopAllPiRuns settles every live run failed, aborts its session, and interrupts a parked gate', async () => {
		const d = freshDb();
		const item = queuedChore(d);
		const worker = new FakePiSession();
		let release!: () => void;
		worker.run = () =>
			new Promise<void>((resolve) => {
				release = resolve;
			});
		const handle = startPiRun(item, {
			database: d,
			home: TMP,
			isReady: READY,
			timeoutMs: 60_000,
			createSession: walkerFactory(worker, [], 'sess-shutdown').factory
		});
		await until(() => worker.calls.includes('prompt')); // the walk reached its first turn
		expect(stopAllPiRuns('server shutdown')).toBeGreaterThanOrEqual(1);
		release();
		await handle.done;
		const row = getRun(handle.run.id, d);
		expect(row?.status).toBe('failed');
		expect(String(row?.receipt?.error)).toBe('server shutdown');

		// now a run parked AT the gate gets the same sweep
		const d2 = freshDb();
		const item2 = queuedChore(d2);
		const worker2 = new FakePiSession();
		worker2.run = () => worker2.finish('work text');
		const handle2 = startPiRun(item2, {
			database: d2,
			home: TMP,
			isReady: READY,
			timeoutMs: 60_000,
			createSession: walkerFactory(worker2, passReviews()).factory
		});
		await until(() => getRun(handle2.run.id, d2)?.status === 'review');
		stopAllPiRuns('server shutdown');
		const run2 = await handle2.done;
		expect(run2?.status).toBe('failed');
		expect(String(run2?.receipt?.error)).toBe('server shutdown');
		expect(getWorkItemByPublicId(item2.publicId, d2)?.status).toBe('failed');
	});
});

describe('engine dispatch', () => {
	it('engineForItem: bugfix/feature/chore seed pi, default stays zeroshot, a saved engine wins', () => {
		const d = freshDb();
		expect(engineForItem({ profile: 'chore' }, d)).toBe('pi');
		expect(engineForItem({ profile: 'bugfix' }, d)).toBe('pi');
		expect(engineForItem({ profile: 'feature' }, d)).toBe('pi');
		expect(engineForItem({ profile: 'default' }, d)).toBe('zeroshot');
		expect(engineForItem({ profile: null }, d)).toBe('zeroshot');
		saveWorkTypeSettings('default', { engine: 'pi' }, d);
		expect(engineForItem({ profile: 'default' }, d)).toBe('pi');
	});

	it('startRunForItem dispatches by the work type engine, faking both runners', () => {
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
		const startZeroshot = vi.fn((item: WorkItem, deps?: unknown): RunHandle => {
			void item;
			void deps;
			return { run: { id: 2 } as RunSummary, done: Promise.resolve(null) };
		});

		startRunForItem(chore, { database: d, startPi, startZeroshot });
		expect(startPi).toHaveBeenCalledTimes(1);
		expect(startZeroshot).not.toHaveBeenCalled();
		expect(startPi.mock.calls[0][0].publicId).toBe(chore.publicId);

		startRunForItem(defaultItem, { database: d, startPi, startZeroshot });
		expect(startZeroshot).toHaveBeenCalledTimes(1);
		expect(startZeroshot.mock.calls[0][0].publicId).toBe(defaultItem.publicId);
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
		// engineForItem(chore) === 'pi', so defaultStart takes the pi branch, asks piReady — which
		// answers false on an empty test home — and the refusal lands on the item, not a run row.
		await processor.tick();
		const after = getWorkItemByPublicId(item.publicId, d);
		expect(after?.lastRunNote).toContain('pi is not authenticated');
		const runs = d.prepare('SELECT COUNT(*) AS n FROM runs').get() as { n: number };
		expect(runs.n).toBe(0);
	});
});
