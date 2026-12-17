import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import type { DatabaseSync } from 'node:sqlite';
import { SessionManager } from '@earendil-works/pi-coding-agent';
import { cleanProse } from '$lib/prose';
import { runTurn, type PiSessionLike, type TurnEvent, type TurnResult } from '$lib/server/chat';
import { db } from '$lib/server/db';
import {
	BREVITY_CONTRACT,
	entryNodeOf,
	GraphWalker,
	parseVerdict,
	reviewerPrompt,
	REVIEWER_SYSTEM_PROMPT,
	scriptCommand,
	tailOf,
	verdictReasons,
	workerTaskPrompt,
	type NodeOutcome
} from '$lib/server/pirun-graph';
import { clearGraphGate, pendingGraphGates, registerGraphGate, type GraphGate } from '$lib/server/graph-gates';
import { deliver, GATE_PREFIX } from '$lib/server/delivery';
import { env } from '$lib/server/env';
import { DIRECT_TOOLS, buildSession, notAuthenticatedMessage, piReady } from '$lib/server/pi';
import { getDefaultModel, resolveRunModel } from '$lib/server/model-settings';
import {
	appendPiRunLog,
	composeSpec,
	emitRunLog,
	setPiSessionFileResolver,
	currentRecapWriter,
	currentRunEventSink,
	resolveCwd,
	type RunHandle
} from '$lib/server/run-support';
import { peekSteeringById, clearSteeringById, steeringSection } from '$lib/server/steering';
import { getWorkTypeSettings } from '$lib/server/work-types';
import { graphForRun } from '$lib/server/work-type-graphs';
import {
	finishRun,
	getRun,
	getWorkItemByPublicId,
	handOffItemSession,
	setItemStatus,
	setLastRunNote,
	startRun,
	type RunOutcome
} from '$lib/server/workitems';
import { recordEvent } from '$lib/server/events';
import type { GraphSpec, GraphNode } from '$lib/server/graphspec';
import type { RunSummary, WorkItem, ZeroshotProfile } from '$lib/types';

// ——— The pi-native execution engine (ADR: run work-type graphs on the embedded pi runtime) ———
// Work-type graphs execute IN this process on the app's embedded pi runtime (pi.ts). This is the
// ONLY execution engine (the zeroshot CLI engine was removed, 2026-12-17): when the item's work
// type carries a GraphSpec (all seeded types do), executeGraph walks it data-driven — the worker
// is ONE continuing pi session, reviewers get fresh-context sessions fed the git diff, script
// nodes run child processes, the approval gate pauses the run at 'review' until the person's
// approve/reject action resumes it (graph-gates.ts). A type with NO graph falls back to the
// phase-1 single-session runner below. This module owns the sessions, timers, ledger and settle
// seams (the shared ones live in run-support.ts):
//
//   · the session events ARE the liveness signal (bridged into the run-log SSE, no stdout rope);
//   · the transcript IS the receipt (the worker's pi session file, recorded in the receipt as
//     sessionId + sessionFile — run-chat and the session terminal resolve it from there);
//   · the settlement is the turn's own completion, not a parsed stdout block: the final assistant
//     message is the summary, capped cleanProse-style;
//   · the timeout ceiling is the work type's timeoutMinutes; on exceed the session is aborted
//     (the chat stop endpoints' pattern) and the run settles failed — no stall watchdog needed.

/** Longest receipt summary kept from the worker's final message. */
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
export type PiSessionFactory = (input: {
	cwd: string;
	home: string;
	systemPrompt: string;
	/** The resolved model reference (`provider/id`) for this run — null/absent means pi chooses. */
	model?: string | null;
	/** Set on boot resume: continue this pi session file instead of a fresh one (forkFrom carries the history). */
	resumeFrom?: string | null;
}) => Promise<PiRunSession>;

/**
 * The production factory: one pi session per run, cwd = the item's target project, the app-owned
 * agentDir (buildSession reads piPaths(home)), and the workbench's tool allowlist — the worker is
 * a direct-session peer that edits the project and runs its checks. The session file lands in
 * pi's NATIVE per-cwd store (~/.pi/agent/sessions/<munged-cwd>/), the direct-session placement:
 * a terminal `pi --session <file>` and the app both read the same store back.
 */
export const defaultPiSessionFactory: PiSessionFactory = async ({ cwd, home, systemPrompt, model, resumeFrom }) => {
	// No custom session dir: the SDK default IS the native per-cwd store — that placement is the feature.
	// Boot resume continues the interrupted session: forkFrom carries the whole history into a fresh
	// file, so the resumed session appends its own record from the first new message.
	const manager = resumeFrom ? SessionManager.forkFrom(resumeFrom, cwd) : SessionManager.create(cwd);
	const session = await buildSession({
		cwd,
		home,
		systemPrompt,
		sessionManager: manager,
		tools: [...DIRECT_TOOLS.full],
		modelRef: model ?? null
	});
	return {
		session,
		sessionId: () => manager.getSessionId(),
		sessionFile: () => manager.getSessionFile() ?? null
	};
};

export interface PiRunDeps {
	/** The item dirs the pi run log appends into (defaults to env.itemsDir). */
	itemsDir?: string;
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
/**
 * Shutdown semantics (0.15.0): pi graph walks SURVIVE. This aborts the in-flight sessions for
 * hygiene but settles nothing — every walk's state was persisted to its receipt after each node,
 * its session file lives in pi's store, and the boot sequence (reconcileOrphanRuns skips
 * resumable walks → resumeInterruptedPiRuns continues them) brings each walk back exactly where
 * it stopped. The person's parked approval gates re-park and keep waiting. Returns how many
 * sessions were aborted.
 */
export function stopAllPiRuns(reason: string, database: DatabaseSync = db()): number {
	let n = 0;
	for (const [, entry] of live) {
		n++;
		try {
			void entry.session?.abort();
		} catch {
			/* already gone */
		}
	}
	// Walks parked at an approval gate hold no session — they are left parked; the boot resume
	// re-registers their gate and the person decides (their pause predates this call).
	void reason;
	void database;
	return n;
}

// ——— the sequential-prompt guarantee ———

/** How long the gate waits between checks of pi's processing flag. */
const IDLE_POLL_MS = 25;

/**
 * Serialize every prompt to one pi session. The runner's contract with a session is strict:
 * prompts are strictly sequential, so pi is never asked to run two turns at once — it would
 * refuse with "Agent is already processing. Specify streamingBehavior ('steer' or 'followUp')
 * to queue the message.", and a run would settle failed on its own scheduling bug. Three
 * layers, in order:
 *   1. CHAIN — a prompt call issued while an earlier one is in flight queues behind it, in
 *      call order. The walker executes a node once per round, so this never actually queues;
 *      it exists so a shared session stays safe even if scheduling ever regresses.
 *   2. GATE — before prompting, pi's own processing state is awaited (isStreaming must
 *      clear: post-run continuations, an external prompter). A re-entry — the worker's
 *      repair re-prompt — aborts a still-active turn first, then awaits idle.
 *   3. QUEUE — if pi still refuses because it is somehow mid-run, the prompt is re-sent with
 *      streamingBehavior 'followUp' (pi queues it) instead of failing the run. The last-
 *      resort net; layers 1–2 are the real fix, queueing alone is not acceptable.
 *
 * The wrap is structural: fakes without pi's isStreaming/isIdle flag are treated as always
 * idle (their prompts resolve only after the turn finishes, so the chain alone orders them).
 * abort() and dispose() pass straight through — the timeout and shutdown paths reach the
 * real session unchanged.
 */
export function serializeSession(session: PiSessionLike): PiSessionLike {
	const busy = (): boolean => {
		const s = session as PiSessionLike & { isStreaming?: boolean; isIdle?: boolean };
		if (typeof s.isStreaming === 'boolean') return s.isStreaming;
		if (typeof s.isIdle === 'boolean') return !s.isIdle;
		return false;
	};
	const awaitIdle = async (): Promise<void> => {
		while (busy()) await new Promise((r) => setTimeout(r, IDLE_POLL_MS));
	};
	let tail: Promise<unknown> = Promise.resolve();
	let turns = 0;
	const guarded: PiSessionLike = {
		subscribe: (listener) => session.subscribe(listener),
		prompt: (text, options) => {
			const run = tail.then(async () => {
				turns++;
				if (busy()) {
					if (turns > 1) {
						// A re-entry (repair re-prompt) must not prompt into a live turn: abort it,
						// then wait for idle — abort-then-await before re-prompting.
						try {
							await session.abort();
						} catch {
							/* already gone — the await below settles as soon as pi reports idle */
						}
					}
					await awaitIdle();
				}
				try {
					await session.prompt(text, options);
				} catch (e) {
					const message = e instanceof Error ? e.message : String(e);
					if (!message.includes('already processing')) throw e;
					// The flag lied or raced: pi says the session is mid-run right now. Queue the
					// message instead of failing the run — the safety net, not the fix.
					await session.prompt(text, { ...options, streamingBehavior: 'followUp' });
				}
			});
			// the chain survives a failed prompt — the next one still runs serialized
			tail = run.then(
				() => undefined,
				() => undefined
			);
			return run;
		},
		getLastAssistantText: () => session.getLastAssistantText(),
		get messages() {
			return session.messages;
		},
		abort: () => session.abort(),
		dispose: () => session.dispose()
	};
	return guarded;
}

/** One turn event as the run-log's single short line — no raw JSON dumps, no per-token noise, thinking never bridged. */
export function renderTurnEvent(ev: TurnEvent): string | null {
	if (ev.type === 'tool') {
		const mark = ev.phase === 'start' ? '▶' : ev.ok ? '✓' : '✗';
		return `${mark} ${toolLine(ev)}`.trimEnd();
	}
	if (ev.type === 'status') return ev.text; // e.g. "Retrying (1/3)…"
	return null; // text and thinking deltas are stream noise — liveness comes from tool/status lines
}

/** A tool call as one scannable fragment: "edit src/x.ts", "check npm test", plain tool name otherwise. */
function toolLine(ev: Extract<TurnEvent, { type: 'tool' }>): string {
	const args = (ev.args ?? {}) as Record<string, unknown>;
	const file = typeof args.file_path === 'string' ? args.file_path : typeof args.path === 'string' ? args.path : null;
	if (ev.toolName === 'read') return file ? `read ${file}` : 'read';
	if (ev.toolName === 'edit' || ev.toolName === 'write') return file ? `edit ${file}` : 'edit';
	if (ev.toolName === 'bash' || ev.toolName === 'execute' || ev.toolName === 'task') {
		const cmd = typeof args.command === 'string' ? args.command.replace(/\s+/g, ' ').trim() : '';
		if (ev.phase === 'start') return cmd ? `check ${cmd.slice(0, 40)}` : 'check';
		return ev.ok ? 'check ok' : 'check failed';
	}
	return ev.toolName;
}

/** The receipt's summary: the worker's final message, cleaned and capped — null when it said nothing. */
export function capSummary(text: string | null | undefined): string | null {
	const raw = (text ?? '').trim();
	if (!raw) return null;
	return cleanProse(raw, SUMMARY_MAX) ?? raw.slice(0, SUMMARY_MAX);
}

// ——— the spec-driven graph walker (executeGraph) ———

/** Largest git diff fed to a reviewer, with a truncation marker past it. */
const WALK_DIFF_MAX = 40_000;

/** Raised when the walk must unwind: the timeout ceiling, the shutdown sweep, or a stalled graph. */
class WalkAborted extends Error {}

/** The worker's own turn failed (pi records provider failures on the reply, it does not throw). */
class WorkerFailed extends Error {
	constructor(message: string, readonly summary: string | null) {
		super(message);
	}
}

/** The person said no at the approval gate — the run settles failed with their reason. */
class GateRejected extends Error {
	constructor(
		readonly nodeKey: string,
		readonly note: string | undefined
	) {
		super(note?.trim() || 'rejected at the approval gate');
	}
}

/** The delivery node's adapter failed after the person approved — the run settles failed. */
class DeliveryFailed extends Error {}

interface WalkContext {
	database: DatabaseSync;
	cwd: string;
	timeoutMs: number;
	logState: { lastAt: number; dropped: number };
	/** The resolved model reference for every session this walk builds (worker + reviewers). */
	model: string | null;
	/** The paused-walk gate, set the moment the walk reaches an approval node. */
	gate: GraphGate | null;
	/** The walk's own promise, hung on the gate so approveItem can await the resumed settle. */
	walkPromise: Promise<RunSummary | null> | null;
	/** Set when this walk continues an interrupted one (boot resume): restore the walker from the
	    saved state, continue the worker session via forkFrom, and re-enter at the saved node. */
	resume?: { walkState: Record<string, unknown>; workerSessionFile: string; parked?: boolean };
}

/**
 * The worker's system prompt: the item's spec in the pi-native shape — no settlement head (its
 * closing-JSON-block demand is meaningless here; the worker's per-node report is the evidence) —
 * plus the BREVITY CONTRACT.
 */
function piWorkerSystemPrompt(item: WorkItem): string {
	const sfe = item.sfe;
	const sfeLine = sfe ? [sfe.surface?.name, sfe.feature?.name, sfe.entity?.name].filter(Boolean).join(' › ') : '';
	return [
		`# ${item.title.trim()}`,
		'',
		item.spec.trim(),
		'',
		'## Target project',
		'',
		item.targetProject ? item.targetProject : '(none — work in the current directory)',
		...(sfeLine
			? ['', '## Composition (SFE)', '', sfeLine, "The project's composition map is at .monster/sfe.json — read it if it exists.", '']
			: []),
		'## Instructions',
		'',
		"Work inside the target project. When the node's work is done and verified, finish with your compact markdown report — not a JSON block.",
		'',
		`<!-- monster.work work item ${item.publicId} -->`,
		'',
		BREVITY_CONTRACT
	].join('\n');
}

/** git diff HEAD of the target project, capped — the fresh-context reviewer's whole view of the change. */
function gitDiffTail(cwd: string, deadline: number): string {
	const remaining = Math.max(1_000, deadline - Date.now());
	try {
		const r = spawnSync('git', ['diff', 'HEAD'], {
			cwd,
			encoding: 'utf8',
			timeout: remaining,
			windowsHide: true,
			maxBuffer: 16 * 1024 * 1024
		});
		if (r.error) return `(git diff unavailable: ${r.error.message})`;
		const out = `${r.stdout ?? ''}`.trim();
		if (!out) return '(no uncommitted changes — the working tree is clean)';
		return out.length > WALK_DIFF_MAX ? `${out.slice(0, WALK_DIFF_MAX)}\n… (diff truncated)` : out;
	} catch (e) {
		return `(git diff unavailable: ${e instanceof Error ? e.message : String(e)})`;
	}
}

interface ScriptResult {
	label: 'pass' | 'reject';
	exitCode: number | null;
	outputTail: string;
	note?: string;
}

/** A script node: its instruction's first line runs as a shell command in the target project; exit 0 passes, anything else rejects. */
function runScriptNode(node: GraphNode, cwd: string, deadline: number): ScriptResult {
	const command = scriptCommand(node.instructions);
	if (!command) {
		return { label: 'reject', exitCode: null, outputTail: '', note: 'script node carries no command in its instructions' };
	}
	if (deadline - Date.now() <= 0) {
		return { label: 'reject', exitCode: null, outputTail: '', note: "the run's time ceiling was already spent" };
	}
	const r = spawnSync(command, {
		cwd,
		shell: true,
		encoding: 'utf8',
		timeout: Math.max(1_000, deadline - Date.now()),
		windowsHide: true,
		maxBuffer: 4 * 1024 * 1024
	});
	const outputTail = tailOf(`${r.stdout ?? ''}\n${r.stderr ?? ''}`);
	if (r.status === 0) return { label: 'pass', exitCode: 0, outputTail };
	const note = r.error ? r.error.message : undefined;
	return { label: 'reject', exitCode: r.status ?? null, outputTail, ...(note ? { note } : {}) };
}

/** The walk's receipt: engine + flat node outcomes + the serialized walk state (+ summary/error/session facts). */
function walkReceipt(
	walker: GraphWalker,
	extra: { summary?: string | null; error?: string }
): Record<string, unknown> {
	const workerSessionId = walker.state.workerSessionId ?? undefined;
	const workerSessionFile = walker.state.workerSessionFile ?? undefined;
	return {
		engine: 'pi',
		nodes: walker.state.outcomes,
		graphWalk: {
			currentNode: walker.state.currentNode,
			loops: walker.state.loops,
			notes: walker.state.notes,
			outcomes: walker.state.outcomes,
			workerSessionId: walker.state.workerSessionId,
			workerSessionFile: walker.state.workerSessionFile
		},
		...(extra.summary ? { summary: extra.summary } : {}),
		...(extra.error ? { error: extra.error } : {}),
		...(workerSessionId ? { sessionId: workerSessionId } : {}),
		...(workerSessionFile ? { sessionFile: workerSessionFile } : {})
	};
}

/**
 * Walk the item's GraphSpec end to end on the embedded runtime. Data-driven: the spec is read at
 * run time, so an edit at /work-types lands on the very next run with no code change. The worker
 * is ONE continuing pi session; every reviewer execution is a fresh-context session fed the git
 * diff; scripts are child processes; the approval node pauses the run at 'review' until the
 * person's approve/reject action resolves the gate (graph-gates.ts) — an in-process await; a
 * restart kills the pause and boot reconciliation settles the run interrupted (v1).
 */
async function executeGraph(
	item: WorkItem,
	runId: number,
	entry: LivePiRun,
	deps: PiRunDeps,
	ctx: WalkContext,
	spec: GraphSpec,
	settled: (run: RunSummary | null) => RunSummary | null
): Promise<RunSummary | null> {
	const { database, cwd, logState } = ctx;
	const home = deps.home ?? env.home;
	// Boot resume: restore the walker from the persisted walk state — currentNode, loop count,
	// notes and per-node outcomes all come back, so the walk re-enters exactly where it stopped.
	const walker = ctx.resume ? new GraphWalker(spec, ctx.resume.walkState) : new GraphWalker(spec);
	const factory = deps.createSession ?? defaultPiSessionFactory;
	const itemsDir = deps.itemsDir ?? env.itemsDir;
	const emit = (nodeKey: string, line: string): void => {
		const prefixed = `[${nodeKey}] ${line}`;
		appendPiRunLog(itemsDir, item.publicId, runId, prefixed); // durable: the /logs tail reads it
		emitRunLog(item.publicId, runId, prefixed, logState);
	};

	let deadline = Date.now() + ctx.timeoutMs;
	let timer: ReturnType<typeof setTimeout> | undefined;
	let workerSession: PiRunSession | null = null;
	const reviewerSessions: PiRunSession[] = [];
	let workerSummary: string | null = null;
	let workerTurns = ctx.resume ? 1 : 0; // the resume's first worker turn is a continuation, not a first pass
	let pausedOnce = ctx.resume?.parked === true;
	let resumedApproval = false;

	const armTimer = (): void => {
		if (timer) clearTimeout(timer);
		const remaining = deadline - Date.now();
		if (remaining <= 0) return; // the loop-top check settles the run on the next turn boundary
		timer = setTimeout(() => {
			entry.abortReason = `timed out after ${Math.round(ctx.timeoutMs / 60_000)} min`;
			void entry.session?.abort().catch(() => {
				/* the timeout settle below no longer depends on the abort landing */
			});
		}, remaining);
	};

	const settleFailed = (error: string, summary: string | null): RunSummary | null => {
		const run = finishRun(
			runId,
			{ status: 'failed', runId: null, receipt: walkReceipt(walker, { error, summary }) },
			database
		);
		if (pausedOnce) {
			// the pause already moved the item to 'review'; finishRun no longer mirrors it
			setItemStatus(item.id, 'failed', database);
			setLastRunNote(item.id, error, database);
		}
		return run;
	};

	try {
		// The worker is the PRIMARY continuing session: one context across the whole walk. The
		// steering note rides in the system prompt and is cleared once the session exists.
		const steering = peekSteeringById(item.id, database);
		workerSession = await factory({ cwd, home, systemPrompt: piWorkerSystemPrompt(item) + steeringSection(steering), model: ctx.model, resumeFrom: ctx.resume?.workerSessionFile });
		clearSteeringById(item.id, database);
		// ONE session per node, prompts strictly sequential: every turn to the worker goes through
		// the guard (chain → idle gate → followUp net) — pi never sees two turns at once.
		const workerGuarded = serializeSession(workerSession.session);
		entry.session = workerGuarded;
		// the session's store facts exist the moment the session does — a mid-turn timeout or a
		// shutdown still leaves them on the receipt (the transcript is the receipt, even truncated)
		walker.state.workerSessionId = workerSession.sessionId();
		walker.state.workerSessionFile = workerSession.sessionFile();
		// The walk state persists from the moment the session exists — a crash before the first
		// node completes is still resumable (the receipt is the boot resume's source of truth).
		database.prepare('UPDATE runs SET receipt = ? WHERE id = ?').run(JSON.stringify(walkReceipt(walker, {})), runId);

		/** One session turn, its events bridged into the run log under the node's key. */
		const drainTurn = async (session: PiSessionLike, text: string, nodeKey: string): Promise<TurnResult> => {
			const turn = runTurn(session, text);
			while (true) {
				const n = await turn.next();
				if (n.done) return n.value;
				const line = renderTurnEvent(n.value);
				if (line) emit(nodeKey, line);
			}
		};

		/** Execute one node by kind; returns its outcome for the walker's advance(). */
		const runNode = async (key: string): Promise<{ key: string; label: 'pass' | 'reject'; extra: Partial<NodeOutcome> }> => {
			const node = walker.node(key);
			walker.trackExecution(node);
			// Persist the moment currentNode is claimed — the state on disk must always name the
			// node a resume would re-enter (the session-existence persist runs before this and
			// records currentNode null).
			database.prepare('UPDATE runs SET receipt = ? WHERE id = ?').run(JSON.stringify(walkReceipt(walker, {})), runId);
			switch (node.kind) {
				case 'worker': {
					entry.session = workerGuarded;
					armTimer();
					const first = workerTurns === 0;
					workerTurns++;
					const repair =
						!first && walker.loops > 0
							? { loop: walker.loops, max: spec.bounds.maxRepairLoops, feedback: walker.repairFeedback() }
							: ctx.resume && first
								? { loop: 0, max: spec.bounds.maxRepairLoops, feedback: 'You were interrupted by a server restart — your session was resumed. Continue the task from where you left off.' }
								: null;
					const result = await drainTurn(workerGuarded, workerTaskPrompt(node, repair), node.key);
				if (entry.abortReason) throw new WalkAborted(entry.abortReason);
				if (result.error) {
					// pi records provider failures on the reply — the failed turn is still a node outcome
					throw new WorkerFailed(result.error, capSummary(result.text));
				}
					workerSummary = capSummary(result.text);
					walker.state.workerSessionId = workerSession!.sessionId();
					walker.state.workerSessionFile = workerSession!.sessionFile();
					if (repair) emit(node.key, `repair loop ${walker.loops} of ${spec.bounds.maxRepairLoops} applied`);
					return { key, label: 'pass', extra: { sessionFile: workerSession!.sessionFile() } };
				}
				case 'reviewer': {
					// FRESH CONTEXT, every execution: the reviewer never inherits the worker's session —
					// and never shares one with a concurrently executing node (factory per execution).
					const rs = await factory({ cwd, home, systemPrompt: REVIEWER_SYSTEM_PROMPT, model: ctx.model });
					reviewerSessions.push(rs);
					const reviewerGuarded = serializeSession(rs.session);
					entry.session = reviewerGuarded;
					armTimer();
					const result = await drainTurn(
						reviewerGuarded,
						reviewerPrompt(node, gitDiffTail(cwd, deadline), { title: item.title, spec: item.spec }),
						node.key
					);
					if (entry.abortReason) throw new WalkAborted(entry.abortReason);
					let verdict = parseVerdict(result.text);
					let rejectNote: string | undefined;
					if (!verdict) {
						verdict = 'REJECT'; // fail-closed
						rejectNote = result.error
							? `review failed (${result.error}) — routed as REJECT (fail-closed)`
							: 'no PASS/REJECT verdict line found — routed as REJECT (fail-closed)';
					} else if (verdict === 'REJECT') {
						const reasons = verdictReasons(result.text);
						if (reasons) rejectNote = reasons; // the verbatim material repair feedback quotes
					}
					const sessionFile = rs.sessionFile();
					if (verdict === 'REJECT' && walker.capped) {
						// rejections past maxRepairLoops no longer loop — force-advance along the pass edges
						const reasons = verdictReasons(result.text);
						const forced = walker.forcedAdvanceNote(reasons ? [`REJECT — ${reasons}`] : []);
						walker.state.notes.push(forced);
						emit(node.key, forced);
						return { key, label: 'pass', extra: { verdict: 'REJECT (forced advance)', note: forced, sessionFile } };
					}
					emit(node.key, verdict);
					if (rejectNote) emit(node.key, rejectNote);
					return {
						key,
						label: verdict === 'PASS' ? 'pass' : 'reject',
						extra: { verdict, ...(rejectNote ? { note: rejectNote } : {}), sessionFile }
					};
				}
				case 'script': {
					const command = scriptCommand(node.instructions);
					emit(node.key, command ? `running: ${command}` : 'no command in the script node');
					const r = runScriptNode(node, cwd, deadline);
					emit(node.key, r.label === 'pass' ? 'exit 0' : `exit ${r.exitCode ?? '—'}${r.note ? ` — ${r.note}` : ''}`);
					const extra: Partial<NodeOutcome> = {
						exitCode: r.exitCode,
						outputTail: r.outputTail,
						...(r.label === 'reject' ? { verdict: `exit ${r.exitCode ?? '—'}` } : {}),
						...(r.note ? { note: r.note } : {})
					};
					if (r.label === 'reject' && walker.capped) {
						const forced = walker.forcedAdvanceNote();
						walker.state.notes.push(forced);
						emit(node.key, forced);
						return { key, label: 'pass', extra: { ...extra, verdict: 'REJECT (forced advance)' } };
					}
					return { key, label: r.label, extra };
				}
				case 'approval': {
					// PAUSE: settle nothing; the run parks at 'review' with the walk state in its receipt,
					// and the person's approve/reject action resolves the gate. In-process await — a
					// restart kills the pause; boot reconciliation settles the run interrupted (v1).
					const gate = registerGraphGate({ workItemId: item.id, runId, database });
					ctx.gate = gate;
					gate.done = ctx.walkPromise;
					const remaining = deadline - Date.now();
					pausedOnce = true;
					walker.state.currentNode = node.key; // stays set through the pause: the receipt shows where the walk is parked
					entry.session = null;
					if (timer) clearTimeout(timer);
					// The park receipt carries the worker's report only — the pause itself is the run's status.
				const forced = walker.capped ? ` — ${walker.forcedAdvanceNote()}` : '';
				const summary = capSummary(workerSummary ? workerSummary + forced : `the walk paused at ${node.title} for your decision`);
					finishRun(runId, { status: 'review', runId: null, receipt: walkReceipt(walker, { summary }) }, database);
					emit(node.key, 'paused for your approval');
					const answer = await gate.wait();
					clearGraphGate(item.id);
					ctx.gate = null;
					if (gate.interruptedNote) throw new WalkAborted(gate.interruptedNote);
					// the pause is exempt from the time budget: the walk keeps whatever ceiling it had
					deadline = Date.now() + Math.max(1_000, remaining);
					walker.state.currentNode = null;
					if (!answer.approved) throw new GateRejected(node.key, answer.note);
					resumedApproval = true;
					emit(node.key, 'approved — resuming the walk');
					return { key, label: 'pass', extra: { verdict: 'approved' } };
				}
				case 'delivery': {
					// The delivery node performs the existing delivery contract when it owns the hand-off:
					// leave-local always, and any level after the graph's own approval gate. A non-leave-local
					// level with no approval node in the graph still lands at the classic delivery gate —
					// approveItem delivers there, so the walk must not deliver twice.
					const level = item.deliveryLevel;
					if (level === 'leave-local' || resumedApproval) {
						const delivery = await deliver(level, item.targetProject, { title: item.title, publicId: item.publicId });
						if (!delivery.ok) throw new DeliveryFailed(delivery.summary);
						emit(node.key, delivery.summary);
						return { key, label: 'pass', extra: { note: delivery.summary } };
					}
					emit(node.key, `delivery ${level} waits at the delivery gate`);
					return { key, label: 'pass', extra: { note: `delivery ${level} is applied at the delivery gate` } };
				}
			}
		};

		// Re-entry rule: a resumed walk continues at its saved node (a parked approval re-parks
		// until the person answers; a mid-work worker node re-runs with the continuation note).
		let ready = ctx.resume && walker.state.currentNode ? [walker.state.currentNode] : walker.start();
		while (true) {
			if (entry.abortReason) throw new WalkAborted(entry.abortReason);
			if (ready.length === 0) throw new Error('the graph walk stalled — no node became ready');
			// unlabeled out-edges fire in parallel: the seed's two reviewers review CONCURRENTLY
			const results = await Promise.all(ready.map((key) => runNode(key)));
			const finished = results.some((r) => walker.node(r.key).kind === 'delivery');
			const nexts = results.flatMap((r) => walker.advance(walker.node(r.key), r.label, r.extra));
			// The walk state persists after EVERY round — a crash or restart mid-node loses only
			// that node; the boot resume continues from the receipt's saved walker state.
			database.prepare('UPDATE runs SET receipt = ? WHERE id = ?').run(JSON.stringify(walkReceipt(walker, {})), runId);
			if (finished) break;
			// ONE execution per node per round: each advance() drains the walker's queue
			// independently, so two same-round rejections both fire the worker's reject in-edge and
			// each reports the repair sink — an undeduped ready list would execute the worker twice
			// CONCURRENTLY and prompt one session twice (pi: "Agent is already processing").
			ready = [...new Set(nexts)];
		}

		// The delivery contract ran; settle 'done' — the recap and the outcome moment fire exactly
		// like the phase-1 path, through the same settled() seam.
		const summary = workerSummary ?? 'the graph walk finished';
		const run = finishRun(runId, { status: 'done', runId: null, receipt: walkReceipt(walker, { summary }) }, database);
		if (pausedOnce) {
			// finishRun only mirrors the item while the run row was live; after a gate pause the walk settles the item itself
			setItemStatus(item.id, 'done', database);
			setLastRunNote(item.id, null, database);
			recordEvent(item.id, 'passed', `run #${runId} passed — ${summary}`, { database });
			handOffItemSession(item.id, database);
		}
		return settled(run);
	} catch (e) {
		if (timer) clearTimeout(timer);
		clearGraphGate(item.id);
		ctx.gate = null;
		if (e instanceof WalkAborted) {
			return settled(settleFailed(entry.abortReason ?? e.message, workerSummary));
		}
		if (e instanceof WorkerFailed) {
			const nodeKey = walker.state.currentNode;
			if (nodeKey) {
				walker.state.outcomes.push({ key: nodeKey, kind: 'worker', label: 'reject', note: e.message, loops: walker.loops });
			}
			return settled(settleFailed(e.message, e.summary));
		}
		if (e instanceof GateRejected) {
			walker.state.outcomes.push({
				key: e.nodeKey,
				kind: 'approval',
				label: 'reject',
				verdict: 'rejected',
				...(e.note ? { note: e.note } : {}),
				loops: walker.loops
			});
			const run = finishRun(runId, { status: 'failed', runId: null, receipt: walkReceipt(walker, { error: e.message }) }, database);
			setItemStatus(item.id, 'failed', database);
			setLastRunNote(item.id, e.message, database);
			recordEvent(item.id, 'failed', `run #${runId} rejected at the approval gate${e.note ? `: ${e.note}` : ''}`, { database });
			return settled(run);
		}
		if (e instanceof DeliveryFailed) {
			const run = finishRun(runId, { status: 'failed', runId: null, receipt: walkReceipt(walker, { error: e.message }) }, database);
			setItemStatus(item.id, 'failed', database);
			setLastRunNote(item.id, `${GATE_PREFIX} ${e.message}`, database);
			recordEvent(item.id, 'failed', `delivery failed — ${e.message}`, { database });
			return settled(run);
		}
		const message = e instanceof Error ? e.message : String(e);
		return settled(settleFailed(message, workerSummary));
	} finally {
		if (timer) clearTimeout(timer);
		entry.session = null;
		for (const rs of reviewerSessions) {
			try {
				rs.session.dispose();
			} catch {
				/* already gone */
			}
		}
		try {
			workerSession?.session.dispose();
		} catch {
			/* already gone */
		}
	}
}

/** The run body, once the ledger row exists. The ledger row first, then the engine, settle via finishRun. */
async function execute(
	item: WorkItem,
	runId: number,
	deps: PiRunDeps,
	resume?: { walkState: Record<string, unknown>; workerSessionFile: string; parked?: boolean }
): Promise<RunSummary | null> {
	const database = deps.database ?? db();
	const home = deps.home ?? env.home;
	const typeSettings = getWorkTypeSettings((item.profile ?? 'default') as ZeroshotProfile, database);
	const timeoutMs = deps.timeoutMs ?? typeSettings.timeoutMinutes * 60_000;
	// The model this run's sessions use: the type's pick, else the app-wide default, else pi chooses.
	const model = resolveRunModel(typeSettings.model, getDefaultModel(database));
	// Live-activity rate limiting: one state object per run, reset here (emitRunLog's contract).
	const logState = { lastAt: 0, dropped: 0 };
	const itemsDir = deps.itemsDir ?? env.itemsDir;
	// One seam for every log line: the durable pi log (the /logs tail) + the live SSE bridge.
	const log = (line: string): void => {
		appendPiRunLog(itemsDir, item.publicId, runId, line);
		emitRunLog(item.publicId, runId, line, logState);
	};
	const entry: LivePiRun = { runId, session: null, abortReason: null, database };
	live.set(runId, entry);
	// A settled run gets its hamster recap (ADR-0014) and the workbench's outcome moment — the
	// shared settle seams (run-support.ts), one wiring for every engine.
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
		// One line in the run log names the model every session of this run uses (type > settings > pi default).
		log(`model: ${model ?? 'pi default'}`);

		// The spec-driven walk is the default: every seeded type carries a GraphSpec, read at run
		// time so /work-types edits land on the very next run. No graph → the phase-1 single session.
		const runGraph = graphForRun(item.profile ?? null, item.graphVersionId ?? null, database);
		if (runGraph) {
			const ctx: WalkContext = {
				database,
				cwd: cwd.cwd,
				timeoutMs,
				logState,
				model,
				gate: null,
				walkPromise: null,
				resume
			};
			const walk = executeGraph(item, runId, entry, deps, ctx, runGraph.spec, settled);
			ctx.walkPromise = walk;
			return await walk;
		}
		// The phase-1 fallback's run input: spec + steering, verbatim.
		const note = peekSteeringById(item.id, database);
		const specText = composeSpec(item, null) + steeringSection(note);

		const pi = await (deps.createSession ?? defaultPiSessionFactory)({
			cwd: cwd.cwd,
			home,
			systemPrompt: specText,
			model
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
			if (line) log(line);
			next = await turn.next();
		}
		const result = next.value;

		// The transcript IS the receipt: the session's store facts, read after the turn.
		const sessionId = pi.sessionId();
		const sessionFile = pi.sessionFile();
		const summary = capSummary(result.text);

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
					engine: 'pi'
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
	/** Injected for tests — the pi starter. */
	startPi?: (item: WorkItem, deps?: PiRunDeps) => RunHandle;
}

/**
 * Start the item's run on the embedded pi runtime: the ledger row first (startRun inside the
 * starter), then the engine. The pre-gates (piReady / resolveCwd) stay at the call sites — the
 * processor and the manual run route phrase their refusals differently.
 */
export function startRunForItem(item: WorkItem, deps: StartDispatchDeps = {}): RunHandle {
	const database = deps.database ?? db();
	return (deps.startPi ?? startPiRun)(item, { database });
}

/** Start one pi-session run for the item: the ledger row first, then the session. Never awaits the turn. */
/**
 * Boot resume: every interrupted pi graph walk whose receipt names a worker session file on disk
 * continues exactly where it stopped — the walker is restored from the persisted state and the
 * worker session continues via forkFrom (the whole history rides along). Parked approval gates
 * re-park and wait for the person again. Runs without resumable state are left to the boot
 * reconciliation (which failed them honestly). Fire-and-forget: called once at boot.
 */
export function resumeInterruptedPiRuns(database: DatabaseSync = db(), deps: PiRunDeps = {}): number {
	// 'running' walks only: a run parked at 'review' needs NO resume — its walk reached the human
	// gate, and approve/reject work across restarts via delivery.ts's gate-less fallback. A boot
	// resume of a parked walk would create a second walk racing the gate decision.
	const rows = database.prepare(`SELECT id, workItemId FROM runs WHERE status = 'running'`).all();
	let resumed = 0;
	for (const row of rows) {
		const rec = row as Record<string, unknown>;
		const runRowId = Number(rec.id);
		const workItemId = Number(rec.workItemId);
		try {
			const run = getRun(runRowId, database);
			if (!run) continue;
			const receipt = run.receipt as {
				engine?: string;
				graphWalk?: { currentNode?: string | null; loops?: number; notes?: string[]; outcomes?: unknown[]; workerSessionId?: string | null; workerSessionFile?: string | null };
			} | null | undefined;
			const gw = receipt?.engine === 'pi' ? receipt?.graphWalk : undefined;
			if (!gw?.currentNode || !gw.workerSessionFile) continue;
			if (!fs.existsSync(gw.workerSessionFile)) continue;
			const itemRow = database.prepare('SELECT publicId FROM work_items WHERE id = ?').get(workItemId) as
				| { publicId?: string }
				| undefined;
			if (!itemRow?.publicId) continue;
			const item = getWorkItemByPublicId(String(itemRow.publicId), database);
			if (!item) continue;
			execute(item, runRowId, deps, {
				walkState: gw as Record<string, unknown>,
				workerSessionFile: gw.workerSessionFile
			});
			resumed++;
			emitRunLog(item.publicId, runRowId, 'resumed after a restart — continuing the walk', { lastAt: 0, dropped: 0 });
		} catch (e) {
			console.warn(`[monster.work] could not resume run #${runRowId}: ${e instanceof Error ? e.message : String(e)}`);
		}
	}
	return resumed;
}

export function startPiRun(item: WorkItem, deps: PiRunDeps = {}): RunHandle {
	const run = startRun(item.id, deps.database ?? db());
	return { run, done: execute(item, run.id, deps) };
}

/**
 * Stop one live run (POST /api/runs/<id>/stop, the reopen modal's Stop): same shape as the
 * shutdown sweep, scoped to one ledger row — the session is aborted, the walk settles failed
 * with the reason, and a walk parked at an approval gate is resolved false so its own settle
 * writes the same verdict idempotently. True when the run was stopped (or was a parked gate);
 * false when nothing here is executing it.
 */
// The live session-file resolver for the /session page and the /logs tail (see run-support.ts).
setPiSessionFileResolver((runId) => {
	try {
		return live.get(runId)?.session?.sessionFile ?? null;
	} catch {
		return null;
	}
});

export function stopPiRun(runId: number, reason: string, database: DatabaseSync = db()): boolean {
	let stopped = false;
	const entry = live.get(runId);
	if (entry) {
		entry.abortReason ??= reason;
		stopped = true;
		try {
			finishRun(runId, { status: 'failed', runId: null, receipt: { error: reason, engine: 'pi' } }, database);
		} catch {
			/* the executor's own settle writes the same verdict again, idempotently */
		}
		try {
			void entry.session?.abort();
		} catch {
			/* already gone */
		}
	}
	// A walk parked at its approval gate is not in `live` (no session is executing) — find it by
	// ledger run id and interrupt it the way the shutdown sweep does.
	for (const gate of pendingGraphGates()) {
		if (gate.runId !== runId) continue;
		gate.interruptedNote = reason;
		stopped = true;
		try {
			finishRun(gate.runId, { status: 'failed', runId: null, receipt: { error: reason, engine: 'pi' } }, gate.database);
		} catch {
			/* the resumed walk's settle is idempotent */
		}
		try {
			setItemStatus(gate.workItemId, 'failed', gate.database);
			setLastRunNote(gate.workItemId, reason, gate.database);
		} catch {
			/* gone */
		}
		gate.resolve(false);
	}
	return stopped;
}
