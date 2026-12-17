import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { DatabaseSync } from 'node:sqlite';
import type { AgentSessionEvent } from '@earendil-works/pi-coding-agent'; // types only — erased at runtime
import { setRunEventSink, type RunEventSink, type RunHandle } from './zeroshot';
import { engineForItem, startPiRun, startRunForItem, stopAllPiRuns, type PiRunDeps } from './pirun';
import { saveWorkTypeSettings } from './work-types';
import { InboxProcessor } from './processor';
import { confirmClassification, createWorkItem, getRun, getWorkItemByPublicId } from './workitems';
import { registerProject } from './projects';
import { freshDb, deltaEvent, FakePiSession } from './testing';
import type { RunSummary, WorkItem, WorkItemWithRun } from '$lib/types';
import { vi as viCore } from 'vitest';

// ——— The pi-native run engine (pirun.ts), driven with the shared FakePiSession ———
// The session factory is the seam: every test hands in a fake that answers in one turn, so no
// test ever touches the SDK's real session, a provider, or the network. The run settles from the
// turn's own completion — the transcript is the receipt — and streams its events through the
// same run-event sink zeroshot uses (captured here, restored after each test).

let TMP = '';

beforeEach(() => {
	TMP = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'monster-pirun-')));
	viCore.clearAllMocks();
});

afterEach(() => {
	setRunEventSink(null);
	fs.rmSync(TMP, { recursive: true, force: true, maxRetries: 3 });
});

/** A queued chore item — chore is the type that seeds the pi engine. A target must be a registered directory. */
function queuedChore(d: DatabaseSync, target: string | null = null): WorkItemWithRun {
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

/** A fake factory: one FakePiSession answering with a tool pass and a final summary line. */
function fakeFactory(s: FakePiSession, sessionId = 'sess-123', sessionFile?: string) {
	return async () => {
		if (sessionFile) fs.mkdirSync(path.dirname(sessionFile), { recursive: true });
		if (sessionFile && !fs.existsSync(sessionFile)) fs.writeFileSync(sessionFile, '');
		return { session: s, sessionId: () => sessionId, sessionFile: () => sessionFile ?? null };
	};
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

describe('startPiRun — the happy path', () => {
	it('settles done from the turn completion, receipt carries summary/sessionId/sessionFile, log lines were emitted', async () => {
		const d = freshDb();
		const item = queuedChore(d);
		const file = path.join(TMP, 'store', '2026-12-17T09-00-00_sess-123.jsonl');
		const s = new FakePiSession();
		s.run = (emit) => {
			emit(deltaEvent('Working…'));
			emit(toolEvent('start'));
			emit(toolEvent('end'));
			s.finish('The lint config is consolidated and the project lint passes.');
		};
		const { logs, settled } = captureSink();
		const handle = startPiRun(item, {
			database: d,
			home: TMP,
			isReady: READY,
			createSession: fakeFactory(s, 'sess-123', file)
		});

		// the ledger row exists and the item reads as running before the turn ends
		expect(handle.run.status).toBe('running');
		const run = await handle.done;
		expect(run?.status).toBe('done');
		expect(run?.receipt).toMatchObject({
			engine: 'pi',
			sessionId: 'sess-123',
			sessionFile: file,
			summary: 'The lint config is consolidated and the project lint passes.'
		});
		// the live activity got at least the rendered tool line (the shared rate limiter may fold the rest)
		expect(logs[0]).toBe('▶ read');
		expect(logs.length).toBeGreaterThanOrEqual(1);
		// the workbench outcome moment fired exactly once
		expect(settled).toHaveLength(1);
		expect(settled[0].id).toBe(run?.id);
		// the item settled too (leave-local → done)
		expect(getWorkItemByPublicId(item.publicId, d)?.status).toBe('done');
		// the session is disposed once the run is over
		expect(s.dispose).toHaveBeenCalled();
	});

	it('records the receipt on the runs row and keeps runId null (no zeroshot ledger exists)', async () => {
		const d = freshDb();
		const item = queuedChore(d);
		const s = new FakePiSession();
		s.run = () => {
			s.finish('Done.');
		};
		const handle = startPiRun(item, {
			database: d,
			home: TMP,
			isReady: READY,
			createSession: fakeFactory(s, 'sess-abc')
		});
		const run = await handle.done;
		expect(run?.runId).toBeNull();
		const row = d.prepare('SELECT receipt FROM runs WHERE id = ?').get(run?.id ?? -1) as { receipt: string };
		expect(JSON.parse(row.receipt)).toMatchObject({ engine: 'pi', sessionId: 'sess-abc' });
	});

	it('prompts with the composed spec (title, settlement contract, target) and subscribes before prompting', async () => {
		const d = freshDb();
		const dir = path.join(TMP, 'proj');
		fs.mkdirSync(dir);
		const item = queuedChore(d, dir);
		const s = new FakePiSession();
		s.run = () => {
			s.finish('ok');
		};
		await startPiRun(item, { database: d, home: TMP, isReady: READY, createSession: fakeFactory(s) }).done;
		expect(s.calls[0]).toBe('subscribe');
		expect(s.calls[1]).toBe('prompt');
		const prompt = s.prompts[0][0];
		expect(prompt).toContain('Tidy the lint config');
		expect(prompt).toContain('Settlement contract');
		expect(prompt).toContain('## Target project');
		expect(prompt).toContain(`<!-- monster.work work item ${item.publicId} -->`);
	});

	it('a provider failure (pi records it on the reply) settles failed with the error', async () => {
		const d = freshDb();
		const item = queuedChore(d);
		const s = new FakePiSession();
		s.run = (emit) => {
			emit(deltaEvent('trying'));
			s.finish('', 'provider exploded');
		};
		const run = await startPiRun(item, {
			database: d,
			home: TMP,
			isReady: READY,
			createSession: fakeFactory(s)
		}).done;
		expect(run?.status).toBe('failed');
		expect(run?.receipt).toMatchObject({ error: 'provider exploded', engine: 'pi' });
		expect(getWorkItemByPublicId(item.publicId, d)?.status).toBe('failed');
	});

	it('pi unable to answer settles failed before any session is built', async () => {
		const d = freshDb();
		const item = queuedChore(d);
		const s = new FakePiSession();
		const run = await startPiRun(item, {
			database: d,
			home: TMP,
			isReady: async () => false,
			createSession: fakeFactory(s)
		}).done;
		expect(run?.status).toBe('failed');
		expect(String(run?.receipt?.error)).toContain('pi is not authenticated');
		expect(s.calls).toEqual([]); // no session was ever touched
	});

	it('a target that is not a directory fails with the target error', async () => {
		const d = freshDb();
		const gone = path.join(TMP, 'gone');
		const item = queuedChore(d, gone); // registered + created for the confirm gate
		fs.rmSync(gone, { recursive: true, force: true }); // then it vanishes before the run
		const s = new FakePiSession();
		const run = await startPiRun(item, {
			database: d,
			home: TMP,
			isReady: READY,
			createSession: fakeFactory(s)
		}).done;
		expect(run?.status).toBe('failed');
		expect(String(run?.receipt?.error)).toContain('target project is not a directory');
	});
});

describe('startPiRun — the timeout ceiling', () => {
	it('aborts the session and settles failed with the ceiling sentence; no stdout rope involved', async () => {
		const d = freshDb();
		const item = queuedChore(d);
		const s = new FakePiSession();
		let release!: () => void;
		s.run = () =>
			new Promise<void>((resolve) => {
				release = resolve;
			});
		const realAbort = s.abort.bind(s);
		s.abort = async () => {
			await realAbort();
			release();
		};
		const run = await startPiRun(item, {
			database: d,
			home: TMP,
			isReady: READY,
			timeoutMs: 30,
			createSession: fakeFactory(s, 'sess-to', path.join(TMP, 'to.jsonl'))
		}).done;
		expect(run?.status).toBe('failed');
		expect(String(run?.receipt?.error)).toMatch(/^timed out after \d+ min$/);
		expect(String(run?.receipt?.sessionId)).toBe('sess-to');
		expect(s.aborted).toBe(1);
		expect(getWorkItemByPublicId(item.publicId, d)?.status).toBe('failed');
	});

	it('stopAllPiRuns settles every live run failed and aborts its session', async () => {
		const d = freshDb();
		const item = queuedChore(d);
		const s = new FakePiSession();
		let release!: () => void;
		s.run = () =>
			new Promise<void>((resolve) => {
				release = resolve;
			});
		const handle = startPiRun(item, {
			database: d,
			home: TMP,
			isReady: READY,
			timeoutMs: 60_000,
			createSession: fakeFactory(s, 'sess-shutdown')
		});
		// let execute reach its session assignment before the shutdown sweep looks at the entry
		await new Promise<void>((resolve) => setTimeout(resolve, 0));
		expect(stopAllPiRuns('server shutdown')).toBe(1);
		release();
		await handle.done;
		const row = getRun(handle.run.id, d);
		expect(row?.status).toBe('failed');
		expect(String(row?.receipt?.error)).toBe('server shutdown');
		expect(s.aborted).toBe(1);
	});
});

describe('startPiRun — graph script steps', () => {
	it('a graph with script nodes notes honestly that no deterministic command exists', async () => {
		const d = freshDb();
		const now = '2026-12-17T00:00:00.000Z';
		d.prepare('INSERT INTO work_type_graphs (key, createdAt, updatedAt) VALUES (?, ?, ?)').run('chore', now, now);
		const spec = {
			nodes: [
				{ key: 'build', kind: 'worker', title: 'Do the work' },
				{ key: 'check', kind: 'script', title: 'Run checks', instructions: 'npm test' },
				{ key: 'deliver', kind: 'delivery', title: 'Deliver' }
			],
			edges: [
				{ from: 'build', to: 'check' },
				{ from: 'check', to: 'deliver' }
			],
			bounds: { maxRepairLoops: 2 },
			delivery: 'leave-local'
		};
		const v = d
			.prepare(
				'INSERT INTO graph_versions (typeKey, version, spec, note, createdAt, updatedAt) VALUES (?, 1, ?, ?, ?, ?)'
			)
			.run('chore', JSON.stringify(spec), 'test', now, now);
		d.prepare('UPDATE work_type_graphs SET currentVersionId = ? WHERE key = ?').run(Number(v.lastInsertRowid), 'chore');

		const item = queuedChore(d);
		const s = new FakePiSession();
		s.run = () => {
			s.finish('Checks green.');
		};
		const run = await startPiRun(item, {
			database: d,
			home: TMP,
			isReady: READY,
			createSession: fakeFactory(s)
		}).done;
		expect(run?.status).toBe('done');
		expect(String(run?.receipt?.checks)).toContain('Run checks');
		expect(String(run?.receipt?.checks)).toContain('no deterministic command');
		// the graph process contract rode in the prompt, verbatim shape as zeroshot composes it
		expect(s.prompts[0][0]).toContain('## Process contract');
		expect(s.prompts[0][0]).toContain('Run checks — script');
	});
});

describe('engine dispatch', () => {
	it('engineForItem: chore is pi, every other type is zeroshot, a saved engine wins', () => {
		const d = freshDb();
		expect(engineForItem({ profile: 'chore' }, d)).toBe('pi');
		expect(engineForItem({ profile: 'bugfix' }, d)).toBe('zeroshot');
		expect(engineForItem({ profile: 'feature' }, d)).toBe('zeroshot');
		expect(engineForItem({ profile: 'default' }, d)).toBe('zeroshot');
		expect(engineForItem({ profile: null }, d)).toBe('zeroshot');
		saveWorkTypeSettings('bugfix', { engine: 'pi' }, d);
		expect(engineForItem({ profile: 'bugfix' }, d)).toBe('pi');
	});

	it('startRunForItem dispatches by the work type engine, faking both runners', () => {
		const d = freshDb();
		const chore = queuedChore(d);
		const bugfix = (() => {
			const w = createWorkItem({ title: 'Fix it', spec: 'A spec long enough to pass validation.' }, d);
			confirmClassification(w.publicId, 'bugfix', null, d);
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

		startRunForItem(bugfix, { database: d, startPi, startZeroshot });
		expect(startZeroshot).toHaveBeenCalledTimes(1);
		expect(startZeroshot.mock.calls[0][0].publicId).toBe(bugfix.publicId);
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
