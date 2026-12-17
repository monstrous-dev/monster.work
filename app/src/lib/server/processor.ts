import type { DatabaseSync, SQLOutputValue } from 'node:sqlite';
import { db } from '$lib/server/db';
import { env } from '$lib/server/env';
import { createClassifySession, notAuthenticatedMessage, piReady } from '$lib/server/pi';
import {
	autoConfirmable,
	forgetProposal,
	getProposal,
	isProposing,
	kickProposal,
	rememberProposal,
	type ProposalItem
} from '$lib/server/proposals';
import { confirmClassification, readItems, refuseRun, setItemStatus } from '$lib/server/workitems';
import { getWorkTypeSettings } from '$lib/server/work-types';
import { engineForItem, startPiRun } from '$lib/server/pirun';
import { probeZeroshot, resolveCwd, settleStalledRuns, startZeroshotRun } from '$lib/server/zeroshot';
import { getMaxConcurrentRuns, hasLiveRunOnProject, runningRunCount } from '$lib/server/run-limits';
import type { ClassificationProposal, ProcessorState, WorkItem, ZeroshotProfile } from '$lib/types';

// ——— The background processor (ADR-0010) ———
// Works the Inbox while the app is open: a 5 s tick, one action per tick, newest first and
// untouched first — and it stops exactly where the person is needed. Three steps, in order:
//   (a) a live run anywhere holds the single slot — nobody starts a second run behind it;
//   (b) else the newest item whose classification a machine may still settle: kick one pi
//       one-shot, or confirm the remembered proposal when it is sound (a known profile and a
//       real folder, or no target) → queued. A proposal that needs a pick is left to the person;
//   (c) else the newest queued item nobody has touched — no run yet, never refused, not blocked.
// The processor never approves (ADR-0008 stands) and never retries: a refused start, a failed
// run or a parked proposal is the person's to decide. Single-flight: a tick that overlaps
// another is a no-op. Everything is injectable, so the tests drive it with fakes — no pi, no CLI.

export const TICK_MS = 5_000;

/** The phase while work is live or parked at a gate — the shared vocabulary, not a second definition. */
export type { ProcessorPhase } from '$lib/types';

/** One classification one-shot for an item; remembers its answer (kickProposal does that for real). */
export type Kick = (item: ProposalItem) => Promise<ClassificationProposal>;

/** The yes on a proposal — by ledger id, so the processor never looks the row up twice. */
export type Confirm = (workItemId: number, profile: ZeroshotProfile, targetProject: string | null) => unknown;

/** What starts a run: the ledger row first, then the child. A throw is a refusal, written on the item. */
export type Start = (item: WorkItem) => unknown | Promise<unknown>;

export interface ProcessorOptions {
	database?: DatabaseSync;
	/** The classification kick; defaults to marking the item `classifying`, then kickProposal over the app's pi one-shot. */
	kick?: Kick;
	/** The confirming call; defaults to confirmClassification on the row's publicId. */
	confirm?: Confirm;
	/** What starts runs; defaults to the zeroshot adapter over the same database. */
	start?: Start;
	/** Injected for tests: the clock behind the state's timestamps. */
	now?: () => string;
	/** Default TICK_MS. */
	intervalMs?: number;
	/** Where a tick's error goes; defaults to console.error. */
	onError?: (e: unknown) => void;
}

const FINISHED: ReadonlySet<string> = new Set(['done', 'dropped']);

const errMessage = (e: unknown): string => (e instanceof Error ? e.message : String(e));

const IDLE: ProcessorState = {
	started: false,
	active: false,
	currentPublicId: null,
	currentTitle: null,
	phase: null,
	queueDepth: 0,
	startedAt: null,
	lastTickAt: null,
	ticks: 0,
	lastError: null
};

/** The real kick: mark the item `classifying` (what the Inbox shows while the one-shot is out), then one pi one-shot over its text. */
function defaultKick(database: DatabaseSync): Kick {
	return (item) => {
		setItemStatus(item.id, 'classifying', database);
		return kickProposal(item, {
			createSession: () => createClassifySession(),
			isReady: () => piReady(),
			notAuthenticatedMessage: notAuthenticatedMessage()
		});
	};
}

/** The real confirm: the ledger row by id, then the same confirm the person's click goes through — profile and target pinned, queued, proposal forgotten. */
function defaultConfirm(database: DatabaseSync): Confirm {
	return (workItemId, profile, targetProject) => {
		const row = database.prepare('SELECT publicId FROM work_items WHERE id = ?').get(workItemId);
		if (!row) throw new Error(`work item #${workItemId} not found`);
		return confirmClassification(String(row.publicId), profile, targetProject, database);
	};
}

/** The real start: gate the item's engine (zeroshot CLI on PATH, or pi able to answer) and the target must be a folder, else the item is refused — then the ledger row, then the engine. */
function defaultStart(database: DatabaseSync): Start {
	return async (item) => {
		if (engineForItem(item, database) === 'pi') {
			const cwd = resolveCwd(item.targetProject);
			if ('error' in cwd) throw new Error(cwd.error);
			if (!(await piReady())) throw new Error(notAuthenticatedMessage());
			return startPiRun(item, { database });
		}
		if (!probeZeroshot()) throw new Error('zeroshot CLI not found on PATH');
		const cwd = resolveCwd(item.targetProject);
		if ('error' in cwd) throw new Error(cwd.error);
		return startZeroshotRun(item, { database });
	};
}

export class InboxProcessor {
	private readonly database: DatabaseSync;
	private readonly kick: Kick;
	private readonly confirm: Confirm;
	/** Not `start`: that name is the lifecycle method. */
	private readonly startItem: Start;
	private readonly now: () => string;
	private readonly intervalMs: number;
	private readonly onError: (e: unknown) => void;
	private timer: ReturnType<typeof setInterval> | null = null;
	private ticking = false;
	private current: ProcessorState = { ...IDLE };

	constructor(opts: ProcessorOptions = {}) {
		this.database = opts.database ?? db();
		this.now = opts.now ?? (() => new Date().toISOString());
		this.intervalMs = opts.intervalMs ?? TICK_MS;
		this.onError = opts.onError ?? ((e) => console.error('[monster.work:processor]', e));
		this.kick = opts.kick ?? defaultKick(this.database);
		this.confirm = opts.confirm ?? defaultConfirm(this.database);
		this.startItem = opts.start ?? defaultStart(this.database);
	}

	// ——— Lifecycle ———

	/** Arm the tick: one pass now, then every intervalMs. Idempotent; the timer never keeps the process alive on its own. */
	start(): void {
		if (this.timer) return;
		this.current.started = true;
		void this.tick();
		this.timer = setInterval(() => void this.tick(), this.intervalMs);
		this.timer.unref();
	}

	/**
	 * Disarm the tick. Idempotent; leaves no timer behind. What is already running keeps running —
	 * the zeroshot adapter owns that. The state goes back to idle but keeps its ticks, lastTickAt
	 * and lastError, so the page still shows what happened.
	 */
	stop(): void {
		if (this.timer) clearInterval(this.timer);
		this.timer = null;
		this.current = {
			...IDLE,
			ticks: this.current.ticks,
			lastTickAt: this.current.lastTickAt,
			lastError: this.current.lastError
		};
	}

	getState(): ProcessorState {
		return { ...this.current };
	}

	/**
	 * One pass of the loop. Single-flight: a tick that overlaps one still awaiting its kick or
	 * start is a no-op. A thrown error is recorded in lastError and handed to onError — never rethrown.
	 */
	async tick(): Promise<void> {
		if (this.ticking) return;
		this.ticking = true;
		try {
			await this.loop();
		} catch (e) {
			this.current.lastError = errMessage(e);
			this.onError(e);
		} finally {
			this.ticking = false;
		}
	}

	// ——— The loop ———

	private async loop(): Promise<void> {
		this.current.ticks++;
		this.current.lastTickAt = this.now();
		// Before anything else: a run whose cluster went quiet is settled from its own evidence, so a
		// silent cluster cannot hold a slot for the whole rope (run 35: finished at 3.5 min, reported
		// "running" for 45 more because the CLI never exited). Never throws; 0 when nothing stalled.
		try {
			settleStalledRuns(this.database);
		} catch {
			/* a settle miss must never stop the tick */
		}
		// The board as it is right now: one read, both candidate sets, the depth the page shows.
		const { classify, start } = this.candidates();
		const queueDepth = classify.length + start.length;

		// (a) Runs hold the slots (run-limits.ts): while the cap is reached, nothing new starts HERE.
		// The last running row is the one the status line names. Nothing here ever approves.
		const cap = getMaxConcurrentRuns(this.database);
		const running = runningRunCount(this.database);
		const live =
			running > 0
				? (this.database
						.prepare("SELECT id, workItemId, startedAt FROM runs WHERE status = 'running' ORDER BY id DESC LIMIT 1")
						.get() as { id: number; workItemId: number; startedAt: string } | undefined)
				: undefined;
		if (running >= cap) {
			const item = live ? this.item(live.workItemId) : undefined;
			this.set({
				active: true,
				phase: 'running',
				currentPublicId: item?.publicId ?? null,
				currentTitle: item?.title ?? null,
				startedAt: live?.startedAt ?? null,
				queueDepth
			});
			return;
		}

		// (b) The newest item whose classification a machine may still settle.
		if (classify.length > 0) {
			const item = classify[0];
			this.set({
				active: true,
				phase: 'classifying',
				currentPublicId: item.publicId,
				currentTitle: item.title,
				startedAt: this.now(),
				queueDepth
			});
			const proposal = getProposal(item.id) ?? (await this.kick(item));
			// the work type owns this choice too: autoConfirm off means the person always picks
			const typeAllowsAuto = proposal.profile ? getWorkTypeSettings(proposal.profile, this.database).autoConfirm : true;
			if (proposal.profile && autoConfirmable(proposal) && typeAllowsAuto) {
				try {
					await this.confirm(item.id, proposal.profile, proposal.targetProject);
					forgetProposal(item.id);
					// No queued Update (ADR-0012): queueing is plumbing; the run's verdict is the next milestone.
					this.current.lastError = null;
				} catch (e) {
					// Park the proposal as needing a pick: the item reads as urgent and is never retried; the person's own confirm hits the same error.
					const message = `could not auto-confirm: ${errMessage(e)}`;
					rememberProposal(item.id, { ...proposal, error: message });
					throw new Error(message);
				}
			}
			// Not auto-confirmable: left classifying for the person. Its remembered proposal keeps it out of the candidates.
			return;
		}

		// (c) The newest queued item nobody has touched yet.
		if (start.length > 0) {
			const item = start[0];
			try {
				await this.startItem(item);
				this.set({
					active: true,
					phase: 'running',
					currentPublicId: item.publicId,
					currentTitle: item.title,
					startedAt: this.now(),
					lastError: null,
					queueDepth: queueDepth - 1
				});
			} catch (e) {
				// The refusal note drops the item out of the candidates — no retry loop; the person decides.
				refuseRun(item.id, errMessage(e), this.database);
				throw new Error(`could not start "${item.title}": ${errMessage(e)}`);
			}
			return;
		}

		// (d) Nothing owed.
		this.set({ active: false, phase: null, currentPublicId: null, currentTitle: null, startedAt: null, queueDepth: 0 });
	}

	// ——— Candidates ———

	/**
	 * Both candidate sets, newest first (createdAt, then id), from one board read.
	 *
	 * Classify: captured and classifying items a machine may still settle — not mid-kick; a
	 * classifying item with no proposal (lost on a restart, or never asked) or one that is
	 * auto-confirmable and not parked with an error; a captured item the person has not touched
	 * (no lastRunNote — an imported item is theirs). A remembered proposal that needs a pick
	 * keeps its item OUT.
	 *
	 * Start: queued items with no run yet, never refused and not blocked — every blockedBy
	 * target finished (done/dropped) or not a live item, the same rule the Inbox's rows use.
	 */
	private candidates(): { classify: WorkItem[]; start: WorkItem[] } {
		const items = readItems(this.database);
		const statusOf = new Map(items.map((i) => [i.publicId, i.status] as const));
		const classify = items.filter((i) => {
			if (i.status !== 'captured' && i.status !== 'classifying') return false;
			if (isProposing(i.id)) return false;
			const p = getProposal(i.id);
			if (i.status === 'classifying') return p === null || (p.error === null && autoConfirmable(p));
			return i.lastRunNote === null;
		});
		const start = items.filter((i) => {
			if (i.status !== 'queued' || i.lastRunNote !== null || i.latestRun !== null) return false;
			if (!i.blockedBy.every((p) => FINISHED.has(statusOf.get(p) ?? 'dropped'))) return false;
			// one cluster per working tree: a queued item whose project already has a live run simply
			// waits for the next tick (NOT a refusal — nothing is written on the item)
			if (hasLiveRunOnProject(i.targetProject, this.database)) return false;
			// the work type owns this choice too: autoRun off leaves queued work for the person
			const profile = (i.profile ?? 'default') as Parameters<typeof getWorkTypeSettings>[0];
			return getWorkTypeSettings(profile, this.database).autoRun;
		});
		return { classify, start };
	}

	private item(workItemId: number): Pick<WorkItem, 'publicId' | 'title'> | undefined {
		const row = this.database.prepare('SELECT publicId, title FROM work_items WHERE id = ?').get(workItemId) as
			Record<string, SQLOutputValue> | undefined;
		return row ? { publicId: String(row.publicId ?? ''), title: String(row.title ?? '') } : undefined;
	}

	private set(patch: Partial<ProcessorState>): void {
		this.current = { ...this.current, ...patch };
	}
}

// ——— Boot (hooks.server.ts) ———

let _processor: InboxProcessor | null = null;

/** The app's processor over the shared ledger. Lazy: importing this module never opens the database. */
export function getProcessor(): InboxProcessor {
	_processor ??= new InboxProcessor();
	return _processor;
}

/** Boot: arm the tick unless MONSTER_NO_PROCESSOR keeps it off — the test seam; never set it for a real run. */
export function startProcessor(): void {
	if (env.noProcessor) return;
	getProcessor().start();
}

/** Shutdown: disarm the tick — only when a processor exists; this never opens the ledger. */
export function stopProcessor(): void {
	_processor?.stop();
}

/** True when the boot environment keeps the processor off (MONSTER_NO_PROCESSOR). */
export function processorDisabled(): boolean {
	return env.noProcessor;
}
