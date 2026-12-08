import { spawn, spawnSync, type ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import type { DatabaseSync, SQLOutputValue } from 'node:sqlite';
import { db } from '$lib/server/db';
import { getWorkTypeSettings } from '$lib/server/work-types';
import { graphForRun, graphProcessContract } from '$lib/server/work-type-graphs';
import { peekSteeringById, clearSteeringById, steeringSection } from '$lib/server/steering';
import { env } from '$lib/server/env';
import { classifyRun, parseReceipt, receiptRunId, receiptSummary } from '$lib/server/receipt';
import { finishRun, startRun, type RunOutcome } from '$lib/server/workitems';
import type { LiveRun as LiveRunInfo, RunSummary, WorkItem, ZeroshotProfile, ZeroshotReceipt } from '$lib/types';
import bugfixProfile from '$lib/server/profiles/bugfix.json';
import featureProfile from '$lib/server/profiles/feature.json';
import choreProfile from '$lib/server/profiles/chore.json';

// ——— The zeroshot execution core (ADR-0019) ———
// A work item runs as one zeroshot cluster:
//   zeroshot run <spec.md> --no-isolation --provider pi --quiet --result-file <receipt.json>
// Modelled on chief's adapter (plugins.monster/chief, src/lib/server/zeroshot.ts): file-based
// input (never shell-quoted work text), --no-isolation because the item already names its target
// project and worktree isolation is untested on Windows, --provider pi, and an atomic JSON
// receipt. Zeroshot's own per-run records (~/.zeroshot) are the run source of truth; this ledger
// only links the item to a run id and keeps the receipt for the UI.
//
// Machine notes: CLI v7.x on PATH (`zeroshot.cmd` shim on Windows); --quiet because there is no
// TTY (without it the first-run wizard hangs). Delivery flags (--pr/--ship) are never used here.
//
// Profiles (ADR-0021): zeroshot 7.0.1 has no `--profile` flag. Its graph profiles are "cluster
// configs", selected with `--config <name|path>` (see profileConfigArg below for how a name resolves).

export const RUN_TIMEOUT_MS = 20 * 60_000; // a cluster with its own repair loops needs rope
const VERSION_PROBE_TIMEOUT_MS = 10_000;
const BIN = process.platform === 'win32' ? 'zeroshot.cmd' : 'zeroshot';

/**
 * One blocking zeroshot CLI call with the module's spawn hygiene (cmd.exe for the .cmd shim on
 * Windows, hidden, timeboxed) — the conductor's run_status/run_logs/resume_run/stop_run tools
 * and the version probe all run through here. Never throws.
 */
export function runZeroshot(args: string[], timeoutMs = 10_000): { ok: boolean; stdout: string; stderr: string } {
	try {
		const r = spawnSync(BIN, args, {
			encoding: 'utf8',
			timeout: timeoutMs,
			shell: process.platform === 'win32',
			windowsHide: true
		});
		return { ok: r.status === 0, stdout: String(r.stdout ?? ''), stderr: String(r.stderr ?? '') };
	} catch (e) {
		return { ok: false, stdout: '', stderr: e instanceof Error ? e.message : String(e) };
	}
}

export interface RunResult {
	code: number;
	stdout: string;
	stderr: string;
	timedOut?: boolean;
}

export interface RunOptions {
	cwd: string;
	timeoutMs: number;
	/** Reports the child as soon as it exists, with a handle that kills ONLY that recorded pid. */
	onSpawn?: (pid: number | undefined, kill: () => void) => void;
	onStdout?: (chunk: string) => void;
}

export type ZeroshotRunner = (args: string[], opts: RunOptions) => Promise<RunResult>;

let probeMemo: string | null | undefined;

/** Probe once per process (memoized): `zeroshot --version` on PATH -> the version, or null. Never throws. */
export function probeZeroshot(): string | null {
	if (probeMemo === undefined) probeMemo = runProbe();
	return probeMemo;
}

function runProbe(): string | null {
	try {
		const r = spawnSync(BIN, ['--version'], {
			encoding: 'utf8',
			timeout: VERSION_PROBE_TIMEOUT_MS,
			shell: process.platform === 'win32',
			windowsHide: true
		});
		const v = (r.stdout ?? '').trim();
		return r.status === 0 && /^v?\d+\.\d+\.\d+/.test(v) ? v : null;
	} catch {
		return null;
	}
}

/** Kill only the process tree this module recorded — never a hunt, never by image name. */
function killRecorded(pid: number | undefined): void {
	if (!pid) return;
	try {
		if (process.platform === 'win32') spawnSync('taskkill', ['/PID', String(pid), '/T', '/F'], { windowsHide: true });
		else process.kill(pid, 'SIGTERM');
	} catch {
		/* already gone */
	}
}

/** cmd.exe does not escape argv for us: a path with a space must be quoted, a quote doubled. */
function quoteForCmd(a: string): string {
	return /\s/.test(a) ? `"${a.replace(/"/g, '""')}"` : a;
}

/**
 * The real runner. Windows spawn hygiene: the .cmd shim goes through cmd.exe (shell:true); a
 * spawn failure (ENOENT, a bad cwd) RESOLVES as a failed step — it never unwinds the caller.
 */
export const defaultRunner: ZeroshotRunner = (args, opts) =>
	new Promise((resolve) => {
		const argv = process.platform === 'win32' ? args.map(quoteForCmd) : args;
		let child: ChildProcess;
		try {
			child = spawn(BIN, argv, {
				cwd: opts.cwd,
				shell: process.platform === 'win32',
				windowsHide: true,
				stdio: ['ignore', 'pipe', 'pipe']
			});
		} catch (e) {
			resolve({ code: -1, stdout: '', stderr: e instanceof Error ? e.message : String(e) });
			return;
		}
		let stdout = '';
		let stderr = '';
		let timedOut = false;
		child.stdout?.on('data', (c: Buffer) => {
			stdout += c.toString();
			opts.onStdout?.(c.toString());
		});
		child.stderr?.on('data', (c: Buffer) => {
			stderr += c.toString();
		});
		const timer = setTimeout(() => {
			timedOut = true;
			killRecorded(child.pid);
		}, opts.timeoutMs);
		const done = (code: number | null) => {
			clearTimeout(timer);
			resolve({ code: code ?? -1, stdout, stderr, timedOut });
		};
		child.on('error', (e) => {
			stderr += `\n${e.message}`;
			done(-1);
		});
		child.on('close', (code) => done(code));
		opts.onSpawn?.(child.pid, () => {
			clearTimeout(timer);
			killRecorded(child.pid);
		});
	});

/**
 * How a named profile reaches the CLI, as the value of `--config`:
 *   1. an authored file under $MONSTER_WORK_HOME/profiles/<name>.json wins — zeroshot takes an
 *      absolute path as-is, and this folder survives `zeroshot update`;
 *   2. else `default` means zeroshot's own default config (its `settings.defaultConfig`, today
 *      `conductor-bootstrap`) and no flag is passed at all;
 *   3. else an archetype's bundled config (BUNDLED_PROFILE — the app ships one per name, see
 *      src/lib/server/profiles/) is materialized into the item's run dir and passed by path;
 *   4. else the bare name is handed to zeroshot, which resolves it inside its own package's
 *      cluster-templates/ — for a config it ships later. Not found there either → zeroshot's own
 *      error lands in the ledger.
 *
 * Only a plain lowercase name is honoured — it must start with a letter, so nothing can read as a
 * CLI option or a path; anything else means "no flag".
 */

/**
 * The archetypes (ADR-0021) as standalone cluster configs, bundled at build time. zeroshot 7.0.1
 * resolves a bare `--config <name>` only inside cluster-templates/, where no bugfix/feature/chore
 * exists, and its base templates under base-templates/ need a `task_type` only its conductor
 * supplies — so before these, every non-default classification died before any agent ran
 * (ENOENT, then `Missing required params`). Each file is that base shape with the default filled in.
 */
const BUNDLED_PROFILE: Readonly<Record<Exclude<ZeroshotProfile, 'default'>, object>> = {
	bugfix: bugfixProfile,
	feature: featureProfile,
	chore: choreProfile
};

/** Rule 1: the person's $MONSTER_WORK_HOME/profiles/<name>.json, or null. */
function authoredProfile(profile: string | null | undefined, home: string): string | null {
	if (!isPlainName(profile)) return null;
	const authored = path.join(home, 'profiles', `${profile}.json`);
	return fs.existsSync(authored) ? authored : null;
}

/** Rule 4: the bare name for zeroshot to resolve itself — nothing for `default` or odd input. */
function bareProfile(profile: string | null | undefined): string | null {
	return isPlainName(profile) && profile !== 'default' ? profile : null;
}

function isPlainName(profile: string | null | undefined): profile is string {
	return typeof profile === 'string' && /^[a-z][a-z0-9-]*$/.test(profile);
}

/** The home-only composition (authored, else bare) — for callers that know nothing bundled. */
export function profileConfigArg(profile: string | null | undefined, home: string = env.home): string | null {
	return authoredProfile(profile, home) ?? bareProfile(profile);
}

/**
 * Write the archetype's bundled config into `dir` for one run and return its path, or null when the
 * profile has no bundled shape. Overwrites freely: this file is the app's, never a person's.
 */
export function writeBundledProfile(profile: string | null | undefined, dir: string): string | null {
	if (!isPlainName(profile)) return null;
	const config = (BUNDLED_PROFILE as Readonly<Record<string, object>>)[profile];
	if (!config) return null;
	const file = path.join(dir, `profile-${profile}.json`);
	fs.writeFileSync(file, JSON.stringify(config, null, '\t') + '\n');
	return file;
}

/**
 * The argv for one run: file-based input, no isolation, pi provider, atomic receipt, and the
 * profile's `--config` when one is named — the person's authored file, else the bundled config
 * materialized for this run, else the bare name. No delivery flags.
 */
export function buildZeroshotArgs(
	specFile: string,
	resultFile: string,
	profile?: string | null,
	home: string = env.home,
	bundled: string | null = null
): string[] {
	const args = ['run', specFile, '--no-isolation', '--provider', 'pi', '--quiet', '--result-file', resultFile];
	const config = authoredProfile(profile, home) ?? bundled ?? bareProfile(profile);
	return config ? [...args, '--config', config] : args;
}

/** The markdown file the CLI consumes: the item's spec, its target, and how to finish. */
export function composeSpec(item: Pick<WorkItem, 'publicId' | 'title' | 'spec' | 'targetProject'>, processContract?: string | null): string {
	return [
		`# ${item.title.trim()}`,
		'',
		item.spec.trim(),
		'',
		'## Target project',
		'',
		item.targetProject ? item.targetProject : '(none — work in the current directory)',
		'',
		...(processContract ? [processContract.trim(), ''] : []),
		'## Instructions',
		'',
		'Work inside the current directory. Finish with a short summary of what changed and how it was verified.',
		'',
		`<!-- monster.work work item ${item.publicId} -->`,
		''
	].join('\n');
}

/** Where the cluster runs: the item's target project when it names a real directory, else the home. */
export function resolveCwd(targetProject: string | null, home: string = env.home): { cwd: string } | { error: string } {
	if (!targetProject) return { cwd: home };
	try {
		if (fs.statSync(targetProject).isDirectory()) return { cwd: targetProject };
	} catch {
		/* not there — fall through to the error */
	}
	return { error: `target project is not a directory: ${targetProject}` };
}

interface LiveRun {
	pid: number | undefined;
	kill: () => void;
	abortReason: string | null;
	database: DatabaseSync;
}

/** Every cluster this process spawned, by ledger run id — the only processes stopAllRuns may kill. */
const live = new Map<number, LiveRun>();

/** How many clusters are running right now. */
export function liveRunCount(): number {
	return live.size;
}

/** The clusters running right now, for /api/harness — ledger id, item, when it started. */
export function liveRuns(database: DatabaseSync = db()): LiveRunInfo[] {
	if (live.size === 0) return [];
	const stmt = database.prepare(
		'SELECT r.id, w.publicId, w.title, r.startedAt FROM runs r JOIN work_items w ON w.id = r.workItemId WHERE r.id = ?'
	);
	const out: LiveRunInfo[] = [];
	for (const runId of live.keys()) {
		const r = stmt.get(runId) as Record<string, SQLOutputValue> | undefined;
		if (!r) continue;
		out.push({
			id: Number(r.id),
			publicId: String(r.publicId),
			title: String(r.title),
			startedAt: String(r.startedAt)
		});
	}
	return out.sort((a, b) => b.id - a.id);
}

/**
 * The recap writer (recap.ts writeRecapForRun), wired in by hooks.server.ts — this module never
 * imports pi. Null in tests: a settled run then simply gets no hamster notes.
 */
export type RecapWriter = (runId: number, database: DatabaseSync) => Promise<unknown>;
let recapWriter: RecapWriter | null = null;

export function setRecapWriter(fn: RecapWriter | null): void {
	recapWriter = fn;
}

/**
 * The run-event sink (the workbench's outcome cards + live activity), wired in by hooks.server.ts
 * — same seam as the recap writer, so this module never imports the chat hubs. The item hub gets
 * every event; the home canvas mirrors the settle.
 */
export interface RunEventSink {
	onRunLog: (publicId: string, runId: number, line: string) => void;
	onRunSettled: (publicId: string, run: RunSummary) => void;
}
let runEventSink: RunEventSink | null = null;

export function setRunEventSink(sink: RunEventSink | null): void {
	runEventSink = sink;
}

/** A live stdout line for the item's activity feed: clipped, LF-split, rate-limited to ~5/s. */
export function emitRunLog(publicId: string, runId: number, chunk: string, state: { lastAt: number; dropped: number }): void {
	const now = Date.now();
	for (const raw of chunk.split(/\r?\n/)) {
		const line = raw.trim().slice(0, 200);
		if (!line) continue;
		if (now - state.lastAt < 200) {
			state.dropped++;
			continue;
		}
		state.lastAt = now;
		runEventSink?.onRunLog(publicId, runId, state.dropped > 0 ? `(+${state.dropped} lines) ${line}` : line);
		state.dropped = 0;
	}
}

/**
 * Stop every live cluster by its recorded pid (server shutdown). Each ledger row is failed with
 * the reason; the executor's own completion writes the same reason again, idempotently.
 */
export function stopAllRuns(reason: string): number {
	let n = 0;
	for (const [runId, entry] of live) {
		entry.abortReason = reason;
		n++;
		try {
			finishRun(runId, { status: 'failed', runId: null, receipt: { error: reason } }, entry.database);
		} catch {
			/* the ledger keeps whatever was written last */
		}
		entry.kill();
	}
	return n;
}

function withError(receipt: ZeroshotReceipt | null, error: string): ZeroshotReceipt {
	return receipt ? { ...receipt, error } : { error };
}

/** Fold the classifier's verdict into what gets stored: the receipt as-is, plus a summary from stdout
 * when the receipt carries none (v7 receipts don't), plus the error when it failed. */
function outcomeFromClassified(
	c: { status: RunOutcome['status']; summary: string | null; error: string | null },
	receipt: ZeroshotReceipt | null,
	stdout: string
): RunOutcome {
	const summary = receiptSummary(receipt) ?? c.summary ?? (stdout.trim().slice(-400) || null);
	return {
		status: c.status,
		runId: receiptRunId(receipt),
		receipt: { ...receipt, ...(summary ? { summary } : {}), ...(c.error ? { error: c.error } : {}) }
	};
}

async function execute(item: WorkItem, runId: number, deps: RunDeps): Promise<RunSummary | null> {
	const database = deps.database ?? db();
	const runner = deps.runner ?? defaultRunner;
	// The rope comes from the item's work type (chief parity: Feature gets more than Chore).
	const typeSettings = getWorkTypeSettings((item.profile ?? 'default') as ZeroshotProfile, database);
	const timeoutMs = deps.timeoutMs ?? typeSettings.timeoutMinutes * 60_000;
	// Live-activity rate limiting: one state object per run, reset here.
	const logState = { lastAt: 0, dropped: 0 };
	const entry: LiveRun = { pid: undefined, kill: () => {}, abortReason: null, database };
	live.set(runId, entry);
	// A settled run gets its hamster recap (ADR-0014) — fire-and-forget; a recap never fails a run.
	const settled = (run: RunSummary | null): RunSummary | null => {
		if (run && recapWriter) {
			void recapWriter(run.id, database).catch(() => {
				/* the item shows the ledger without it */
			});
		}
		// The workbench's outcome moment: the conversation (item + home) gets the card.
		if (run) runEventSink?.onRunSettled(item.publicId, run);
		return run;
	};
	try {
		const dir = path.join(deps.itemsDir ?? env.itemsDir, item.publicId);
		fs.mkdirSync(dir, { recursive: true });
		const specFile = path.join(dir, 'spec.md');
		const resultFile = path.join(dir, `run-${runId}.zsresult.json`);
		// The pinned graph (or the type's active one) rides as the run input's process contract —
		// the work type's process graph is real, not decoration: edits reach the next run. A pending
		// steering note rides after it, and is cleared only once the run has actually spawned.
		const runGraph = graphForRun(item.profile ?? null, item.graphVersionId ?? null, database);
		const note = peekSteeringById(item.id, database);
		const specText = composeSpec(item, runGraph ? graphProcessContract(runGraph.spec) : null) + steeringSection(note);
		fs.writeFileSync(specFile, specText, 'utf8');

		const cwd = resolveCwd(item.targetProject, deps.home ?? env.home);
		if ('error' in cwd) {
			return settled(finishRun(runId, { status: 'failed', runId: null, receipt: { error: cwd.error } }, database));
		}

		const r = await runner(
			buildZeroshotArgs(
				specFile,
				resultFile,
				item.profile,
				deps.home ?? env.home,
				writeBundledProfile(item.profile, dir)
			),
			{
				cwd: cwd.cwd,
				timeoutMs,
				onSpawn: (pid, kill) => {
					entry.pid = pid;
					entry.kill = kill;
					// The run is real: the note has been delivered (it is in the spec file). Clearing
					// here — not at compose time — is what makes "applies at the next run" honest.
					clearSteeringById(item.id, database);
				},
				onStdout: (chunk) => emitRunLog(item.publicId, runId, chunk, logState)
			}
		);
		const receipt = fs.existsSync(resultFile) ? parseReceipt(fs.readFileSync(resultFile, 'utf8')) : null;
		const outcome: RunOutcome = entry.abortReason
			? { status: 'failed', runId: receiptRunId(receipt), receipt: withError(receipt, entry.abortReason) }
			: r.timedOut
				? {
						status: 'failed',
						runId: receiptRunId(receipt),
						receipt: withError(receipt, `timed out after ${Math.round(timeoutMs / 60_000)} min`)
					}
				: outcomeFromClassified(classifyRun(r.code, receipt, r.stderr, r.stdout), receipt, r.stdout);
		return settled(finishRun(runId, outcome, database));
	} catch (e) {
		try {
			return settled(
				finishRun(
					runId,
					{ status: 'failed', runId: null, receipt: { error: e instanceof Error ? e.message : String(e) } },
					database
				)
			);
		} catch {
			return null; // the ledger is gone too (shutdown) — the boot reconciliation will fail the run
		}
	} finally {
		live.delete(runId);
	}
}

export interface RunDeps {
	/** Injected for tests; defaults to the real CLI runner. */
	runner?: ZeroshotRunner;
	/** Injected for tests; defaults to the app's database. */
	database?: DatabaseSync;
	timeoutMs?: number;
	itemsDir?: string;
	home?: string;
}

export interface RunHandle {
	run: RunSummary;
	/** Resolves when the ledger has the outcome (tests await it; the API route ignores it). */
	done: Promise<RunSummary | null>;
}

/** Start one zeroshot cluster for the item: the ledger row first, then the child. Never awaits the CLI. */
export function startZeroshotRun(item: WorkItem, deps: RunDeps = {}): RunHandle {
	const run = startRun(item.id, deps.database ?? db());
	return { run, done: execute(item, run.id, deps) };
}
