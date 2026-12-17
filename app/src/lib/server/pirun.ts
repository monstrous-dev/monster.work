import type { DatabaseSync } from 'node:sqlite';
import { SessionManager } from '@earendil-works/pi-coding-agent';
import { cleanProse } from '$lib/prose';
import { runTurn, type PiSessionLike, type TurnEvent } from '$lib/server/chat';
import { db } from '$lib/server/db';
import { env } from '$lib/server/env';
import { DIRECT_TOOLS, buildSession, notAuthenticatedMessage, piReady } from '$lib/server/pi';
import {
	composeSpec,
	emitRunLog,
	currentRecapWriter,
	currentRunEventSink,
	resolveCwd,
	startZeroshotRun,
	type RunDeps,
	type RunHandle
} from '$lib/server/zeroshot';
import { peekSteeringById, clearSteeringById, steeringSection } from '$lib/server/steering';
import { getWorkTypeSettings } from '$lib/server/work-types';
import { graphForRun, graphProcessContract } from '$lib/server/work-type-graphs';
import { finishRun, startRun, type RunOutcome } from '$lib/server/workitems';
import type { RunEngine, RunSummary, WorkItem, ZeroshotProfile } from '$lib/types';

// ——— The pi-native execution engine (ADR: run work-type graphs on the embedded pi runtime) ———
// Work-type graphs execute IN this process on the app's embedded pi runtime (pi.ts), starting
// with chore. This module mirrors startZeroshotRun's contract — startRun ledger row first, then
// the engine, a { run, done } handle, settle via finishRun, the same receipt the UI reads — but
// owns its loop the way zeroshot never could:
//
//   · the session events ARE the liveness signal (bridged into the run-log SSE, no stdout rope);
//   · the transcript IS the receipt (the worker's pi session file, recorded in the receipt as
//     sessionId + sessionFile — run-chat and the session terminal resolve it from there);
//   · the settlement is the turn's own completion, not a parsed stdout block: the final assistant
//     message is the summary, capped cleanProse-style;
//   · the timeout ceiling is the work type's timeoutMinutes; on exceed the session is aborted
//     (the chat stop endpoints' pattern) and the run settles failed — no stall watchdog needed.
//
// The zeroshot path (zeroshot.ts) is untouched; the processor and the manual run route dispatch
// on the work type's engine setting.

/** Longest receipt summary kept from the worker's final message (zeroshot's stdout tail cap). */
const SUMMARY_MAX = 400;

/** What a pi-run session hands back: the bridgeable session plus its store facts, read at settle time. */
export interface PiRunSession {
	session: PiSessionLike;
	/** pi's session id (SessionManager.getSessionId()) — pinned for the receipt. */
	sessionId(): string;
	/** The session file path; pi materializes it on the first message, so it is read at settle time. */
	sessionFile(): string | null;
}

/** The session factory seam: tests inject fakes; production builds a real embedded-runtime session. */
export type PiSessionFactory = (input: { cwd: string; home: string; systemPrompt: string }) => Promise<PiRunSession>;

/**
 * The production factory: one pi session per run, cwd = the item's target project, the app-owned
 * agentDir (buildSession reads piPaths(home)), and the workbench's tool allowlist — the worker is
 * a direct-session peer that edits the project and runs its checks. The session file lands in
 * pi's NATIVE per-cwd store (~/.pi/agent/sessions/<munged-cwd>/), the direct-session placement:
 * a terminal `pi --session <file>` and the app both read the same store back.
 */
export const defaultPiSessionFactory: PiSessionFactory = async ({ cwd, home, systemPrompt }) => {
	// No custom session dir: the SDK default IS the native per-cwd store — that placement is the feature.
	const manager = SessionManager.create(cwd);
	const session = await buildSession({
		cwd,
		home,
		systemPrompt,
		sessionManager: manager,
		tools: [...DIRECT_TOOLS.full]
	});
	return {
		session,
		sessionId: () => manager.getSessionId(),
		sessionFile: () => manager.getSessionFile() ?? null
	};
};

export interface PiRunDeps {
	/** Injected for tests; defaults to the embedded-runtime factory. */
	createSession?: PiSessionFactory;
	/** Injected for tests; defaults to the app's database. */
	database?: DatabaseSync;
	/** Injected for tests: the turn ceiling; defaults to the work type's timeoutMinutes. */
	timeoutMs?: number;
	home?: string;
	/** Injected for tests; defaults to piReady() — pi must be able to answer before a run starts. */
	isReady?: (home: string) => Promise<boolean>;
}

interface LivePiRun {
	/** The ledger row this entry settles. */
	runId: number;
	session: PiSessionLike | null;
	/** Set by the timeout, stopAllPiRuns — the ceiling sentence the run settles with. */
	abortReason: string | null;
	database: DatabaseSync;
}

/** Every pi run this process is executing, by ledger run id — what stopAllPiRuns aborts. */
const live = new Map<number, LivePiRun>();

/** How many pi runs are executing right now. */
export function livePiRunCount(): number {
	return live.size;
}

/**
 * Stop every live pi run: settle it failed with the reason, abort its session. Called on server
 * shutdown (hooks.server.ts); the aborted executor's own settle writes the same verdict again,
 * idempotently — the ledger keeps whatever was written first.
 */
export function stopAllPiRuns(reason: string): number {
	let n = 0;
	for (const [, entry] of live) {
		entry.abortReason ??= reason;
		n++;
		try {
			finishRun(
				entry.runId,
				{ status: 'failed', runId: null, receipt: { error: reason, engine: 'pi' } },
				entry.database
			);
		} catch {
			/* the ledger keeps whatever was written last */
		}
		try {
			void entry.session?.abort();
		} catch {
			/* already gone */
		}
	}
	return n;
}

/** One turn event as the run-log's single short line — no raw JSON dumps, no per-token noise. */
export function renderTurnEvent(ev: TurnEvent): string | null {
	if (ev.type === 'tool') {
		const mark = ev.phase === 'start' ? '▶' : ev.ok ? '✓' : '✗';
		const detail = ev.detail ? `: ${ev.detail.replace(/\s+/g, ' ').slice(0, 160)}` : '';
		return `${mark} ${ev.toolName}${detail}`.trimEnd();
	}
	if (ev.type === 'status') return ev.text; // e.g. "Retrying (1/3)…"
	return null; // text deltas are stream noise — liveness comes from tool/status lines
}

/** The receipt's summary: the worker's final message, cleaned and capped — null when it said nothing. */
export function capSummary(text: string | null | undefined): string | null {
	const raw = (text ?? '').trim();
	if (!raw) return null;
	return cleanProse(raw, SUMMARY_MAX) ?? raw.slice(0, SUMMARY_MAX);
}

/**
 * The deterministic script steps of the pinned graph, if any. The GraphSpec's script nodes carry
 * prose instructions only — no shell command field exists in the shape (graphspec.ts), so there
 * is nothing this module can execute deterministically after the worker turn; the steps ride in
 * the process contract and the worker runs them itself. Returns the honest receipt note, or null
 * when the graph has no script steps.
 */
export function scriptChecksNote(runGraph: ReturnType<typeof graphForRun>): string | null {
	const scripts = runGraph?.spec.nodes.filter((n) => n.kind === 'script') ?? [];
	if (scripts.length === 0) return null;
	return `${scripts.length} script step${scripts.length === 1 ? '' : 's'} in the graph (${scripts
		.map((s) => s.title)
		.join(', ')}) carry no deterministic command — they ran as part of the worker turn`;
}

/** The run body, once the ledger row exists. Mirrors zeroshot.execute's shape and settle path. */
async function execute(item: WorkItem, runId: number, deps: PiRunDeps): Promise<RunSummary | null> {
	const database = deps.database ?? db();
	const home = deps.home ?? env.home;
	const typeSettings = getWorkTypeSettings((item.profile ?? 'default') as ZeroshotProfile, database);
	const timeoutMs = deps.timeoutMs ?? typeSettings.timeoutMinutes * 60_000;
	// Live-activity rate limiting: one state object per run, reset here (emitRunLog's contract).
	const logState = { lastAt: 0, dropped: 0 };
	const entry: LivePiRun = { runId, session: null, abortReason: null, database };
	live.set(runId, entry);
	// A settled run gets its hamster recap (ADR-0014) and the workbench's outcome moment — the
	// exact seams zeroshot settles through, read via the getters so the wiring stays single-source.
	const settled = (run: RunSummary | null): RunSummary | null => {
		const recap = currentRecapWriter();
		if (run && recap) {
			void recap(run.id, database).catch(() => {
				/* the item shows the ledger without it */
			});
		}
		if (run) currentRunEventSink()?.onRunSettled(item.publicId, run);
		return run;
	};
	let timer: ReturnType<typeof setTimeout> | undefined;
	try {
		const cwd = resolveCwd(item.targetProject, home);
		if ('error' in cwd) {
			return settled(
				finishRun(runId, { status: 'failed', runId: null, receipt: { error: cwd.error, engine: 'pi' } }, database)
			);
		}
		// pi must be able to answer — the same gate every chat surface uses, before anything is written.
		if (!(await (deps.isReady ?? piReady)(home))) {
			return settled(
				finishRun(
					runId,
					{ status: 'failed', runId: null, receipt: { error: notAuthenticatedMessage(home), engine: 'pi' } },
					database
				)
			);
		}

		// The same run input zeroshot composes: spec + graph process contract + steering, verbatim.
		const runGraph = graphForRun(item.profile ?? null, item.graphVersionId ?? null, database);
		const note = peekSteeringById(item.id, database);
		const specText = composeSpec(item, runGraph ? graphProcessContract(runGraph.spec) : null) + steeringSection(note);

		const pi = await (deps.createSession ?? defaultPiSessionFactory)({
			cwd: cwd.cwd,
			home,
			systemPrompt: specText
		});
		entry.session = pi.session;
		// The note has been delivered (it is in the prompt). Clearing after the session exists —
		// not at compose time — is what makes "applies at the next run" honest.
		clearSteeringById(item.id, database);

		// runTurn subscribes BEFORE prompting (pi's documented contract) and bridges the session's
		// events into a pull-style generator — the events ARE the liveness signal.
		const turn = runTurn(pi.session, specText);
		timer = setTimeout(() => {
			entry.abortReason = `timed out after ${Math.round(timeoutMs / 60_000)} min`;
			void pi.session.abort().catch(() => {
				/* the timeout settle below no longer depends on the abort landing */
			});
		}, timeoutMs);

		let next = await turn.next();
		while (!next.done) {
			const line = renderTurnEvent(next.value);
			if (line) emitRunLog(item.publicId, runId, line, logState);
			next = await turn.next();
		}
		const result = next.value;

		// The transcript IS the receipt: the session's store facts, read after the turn.
		const sessionId = pi.sessionId();
		const sessionFile = pi.sessionFile();
		const summary = capSummary(result.text);
		const scriptChecks = scriptChecksNote(runGraph);

		let outcome: RunOutcome;
		if (entry.abortReason) {
			// The ceiling, not the worker's partial reply, is the truth about why this run ended.
			outcome = {
				status: 'failed',
				runId: null,
				receipt: { error: entry.abortReason, summary, sessionId, sessionFile, engine: 'pi' }
			};
		} else if (result.error) {
			// Gotcha #6 (pi.ts): a provider failure does not throw — it lands on the reply.
			outcome = {
				status: 'failed',
				runId: null,
				receipt: { error: result.error, summary, sessionId, sessionFile, engine: 'pi' }
			};
		} else {
			outcome = {
				status: 'done',
				runId: null,
				receipt: {
					summary,
					sessionId,
					sessionFile,
					engine: 'pi',
					...(scriptChecks ? { checks: scriptChecks } : {})
				}
			};
		}
		return settled(finishRun(runId, outcome, database));
	} catch (e) {
		try {
			return settled(
				finishRun(
					runId,
					{
						status: 'failed',
						runId: null,
						receipt: { error: e instanceof Error ? e.message : String(e), engine: 'pi' }
					},
					database
				)
			);
		} catch {
			return null; // the ledger is gone too (shutdown) — the boot reconciliation will fail the run
		}
	} finally {
		if (timer) clearTimeout(timer);
		entry.session?.dispose();
		live.delete(runId);
	}
}

export interface StartDispatchDeps {
	/** Injected for tests; defaults to the app's database. */
	database?: DatabaseSync;
	/** Injected for tests — the zeroshot starter. */
	startZeroshot?: (item: WorkItem, deps?: RunDeps) => RunHandle;
	/** Injected for tests — the pi starter. */
	startPi?: (item: WorkItem, deps?: PiRunDeps) => RunHandle;
}

/** The engine a work item runs on: its work type's setting, `default` when the item has no profile. */
export function engineForItem(item: Pick<WorkItem, 'profile'>, database?: DatabaseSync): RunEngine {
	return getWorkTypeSettings((item.profile ?? 'default') as ZeroshotProfile, database ?? db()).engine;
}

/**
 * Start the item's run on its work type's engine: the ledger row first (startRun inside either
 * starter), then the child. The engine pre-gates (probeZeroshot / piReady / resolveCwd) stay at
 * the call sites — the processor and the manual run route phrase their refusals differently.
 */
export function startRunForItem(item: WorkItem, deps: StartDispatchDeps = {}): RunHandle {
	const database = deps.database ?? db();
	return engineForItem(item, database) === 'pi'
		? (deps.startPi ?? startPiRun)(item, { database })
		: (deps.startZeroshot ?? startZeroshotRun)(item, { database });
}

/** Start one pi-session run for the item: the ledger row first, then the session. Never awaits the turn. */
export function startPiRun(item: WorkItem, deps: PiRunDeps = {}): RunHandle {
	const run = startRun(item.id, deps.database ?? db());
	return { run, done: execute(item, run.id, deps) };
}
