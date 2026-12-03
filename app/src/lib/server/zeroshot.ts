import { spawn, spawnSync, type ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import type { DatabaseSync, SQLOutputValue } from 'node:sqlite';
import { db } from '$lib/server/db';
import { env } from '$lib/server/env';
import { classifyRun, parseReceipt, receiptRunId, receiptSummary } from '$lib/server/receipt';
import { finishRun, startRun, type RunOutcome } from '$lib/server/workitems';
import type { LiveRun as LiveRunInfo, RunSummary, WorkItem, ZeroshotReceipt } from '$lib/types';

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
 *   3. else the bare name is handed to zeroshot, which resolves it inside its own package's
 *      cluster-templates/ — so `bugfix` / `feature` / `chore` run only once that config exists
 *      there (or as an authored file, see 1). Until then zeroshot's own error lands in the ledger.
 *
 * Only a plain lowercase name is honoured — it must start with a letter, so nothing can read as a
 * CLI option or a path; anything else means "no flag".
 */
export function profileConfigArg(profile: string | null | undefined, home: string = env.home): string | null {
	if (!profile || !/^[a-z][a-z0-9-]*$/.test(profile)) return null;
	const authored = path.join(home, 'profiles', `${profile}.json`);
	if (fs.existsSync(authored)) return authored;
	return profile === 'default' ? null : profile;
}

/**
 * The argv for one run: file-based input, no isolation, pi provider, atomic receipt, and the
 * profile's `--config` when one is named. No delivery flags.
 */
export function buildZeroshotArgs(
	specFile: string,
	resultFile: string,
	profile?: string | null,
	home: string = env.home
): string[] {
	const args = ['run', specFile, '--no-isolation', '--provider', 'pi', '--quiet', '--result-file', resultFile];
	const config = profileConfigArg(profile, home);
	return config ? [...args, '--config', config] : args;
}

/** The markdown file the CLI consumes: the item's spec, its target, and how to finish. */
export function composeSpec(item: Pick<WorkItem, 'publicId' | 'title' | 'spec' | 'targetProject'>): string {
	return [
		`# ${item.title.trim()}`,
		'',
		item.spec.trim(),
		'',
		'## Target project',
		'',
		item.targetProject ? item.targetProject : '(none — work in the current directory)',
		'',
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
	const timeoutMs = deps.timeoutMs ?? RUN_TIMEOUT_MS;
	const entry: LiveRun = { pid: undefined, kill: () => {}, abortReason: null, database };
	live.set(runId, entry);
	// A settled run gets its hamster recap (ADR-0014) — fire-and-forget; a recap never fails a run.
	const settled = (run: RunSummary | null): RunSummary | null => {
		if (run && recapWriter) {
			void recapWriter(run.id, database).catch(() => {
				/* the item shows the ledger without it */
			});
		}
		return run;
	};
	try {
		const dir = path.join(deps.itemsDir ?? env.itemsDir, item.publicId);
		fs.mkdirSync(dir, { recursive: true });
		const specFile = path.join(dir, 'spec.md');
		const resultFile = path.join(dir, `run-${runId}.zsresult.json`);
		fs.writeFileSync(specFile, composeSpec(item), 'utf8');

		const cwd = resolveCwd(item.targetProject, deps.home ?? env.home);
		if ('error' in cwd) {
			return settled(finishRun(runId, { status: 'failed', runId: null, receipt: { error: cwd.error } }, database));
		}

		const r = await runner(buildZeroshotArgs(specFile, resultFile, item.profile, deps.home ?? env.home), {
			cwd: cwd.cwd,
			timeoutMs,
			onSpawn: (pid, kill) => {
				entry.pid = pid;
				entry.kill = kill;
			}
		});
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
