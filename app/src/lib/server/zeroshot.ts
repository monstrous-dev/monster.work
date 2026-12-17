import { spawn, spawnSync, type ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync, type SQLOutputValue } from 'node:sqlite';
import { db } from '$lib/server/db';
import { getWorkTypeSettings } from '$lib/server/work-types';
import { graphForRun, graphProcessContract } from '$lib/server/work-type-graphs';
import { peekSteeringById, clearSteeringById, steeringSection } from '$lib/server/steering';
import { env } from '$lib/server/env';
import { classifyRun, parseReceipt, receiptRunId, receiptSummary } from '$lib/server/receipt';
import { collectRunTelemetry, withTelemetryUsage } from '$lib/server/run-telemetry';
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
// Machine notes: CLI v7.x on PATH; --quiet because there is no TTY (without it the first-run wizard
// hangs). Delivery flags (--pr/--ship) are never used here. The npm shim on PATH is never executed
// through cmd.exe: resolveZeroshotEntry reads the shim to the real JS entry and every spawn is
// `node <entry> ...args` with shell:false — the argv is exact, so a multi-word prompt is ONE argv
// element (the 2026-12-09 resume bug) and shell metacharacters inside prompts are inert text.
//
// Profiles (ADR-0021): zeroshot 7.0.1 has no `--profile` flag. Its graph profiles are "cluster
// configs", selected with `--config <name|path>` (see profileConfigArg below for how a name resolves).

export const RUN_TIMEOUT_MS = 20 * 60_000; // a cluster with its own repair loops needs rope
const VERSION_PROBE_TIMEOUT_MS = 10_000;
const BIN = process.platform === 'win32' ? 'zeroshot.cmd' : 'zeroshot';

/** Loud, shared message for every spawn path when the CLI entry can't be resolved — never a shell fallback. */
const ENTRY_UNRESOLVED = 'zeroshot CLI entry could not be resolved — is zeroshot installed on PATH?';

const entryMemo = new Map<string, string | null>();

function isFile(p: string): boolean {
	try {
		return fs.statSync(p).isFile();
	} catch {
		return false;
	}
}

/** The shim file for a bin name: an explicit path is used as-is; a bare name is scanned on PATH. */
function locateShim(binPath: string): string | null {
	if (binPath.includes('/') || binPath.includes('\\') || path.isAbsolute(binPath)) {
		return isFile(binPath) ? binPath : null;
	}
	const dirs = (process.env.PATH ?? '').split(path.delimiter).filter(Boolean);
	const exts = process.platform === 'win32' ? ['', ...(process.env.PATHEXT ?? '').split(';').filter(Boolean)] : [''];
	// `zeroshot.cmd` (BIN on win32) may exist only as the extension-less sh-shim `zeroshot`.
	const names = [binPath];
	const stripped = binPath.replace(/\.(cmd|bat|exe)$/i, '');
	if (stripped !== binPath) names.push(stripped);
	for (const dir of dirs) {
		for (const name of names) {
			for (const ext of exts) {
				const candidate = path.join(dir, name + ext);
				if (isFile(candidate)) return candidate;
			}
		}
	}
	return null;
}

function resolveEntry(binPath: string): string | null {
	const shim = locateShim(binPath);
	if (!shim) return null;
	try {
		const text = fs.readFileSync(shim, 'utf8');
		// The last token ending in .js in the shim text is the entry it wraps — npm quotes it in both
		// flavors. Earlier .js mentions (the cmd-shim's PATHEXT fiddling) never end a token.
		const tokens = [...text.matchAll(/"([^"]*\.js)"|(\S*\.js)/gi)].map((m) => m[1] ?? m[2]);
		const token = tokens.at(-1);
		if (!token) return null;
		const dir = path.dirname(shim);
		// Expand the shim's own directory variable; resolve() cleans the doubled separators that
		// %dp0% (which keeps its trailing backslash) produces.
		const expanded = token
			.replace(/^%~dp0/i, dir)
			.replace(/^%dp0%/i, dir)
			.replace(/^\$basedir/, dir);
		const entry = path.resolve(expanded);
		return isFile(entry) ? entry : null;
	} catch {
		return null;
	}
}

/**
 * The zeroshot CLI's real JS entry, resolved from whatever `zeroshot` shim is on PATH. npm's shims
 * wrap exactly one JS file — `%dp0%\...\cli\index.js" %*` (cmd-shim) or
 * `$basedir/.../cli/index.js" "$@` (sh-shim) — and spawning `node <that entry> ...args` keeps the
 * argv exact: shell:false, no cmd.exe, no quoting layer. Memoized per bin path (probeMemo
 * precedent); null when the shim or its entry can't be resolved.
 */
export function resolveZeroshotEntry(binPath: string = BIN): string | null {
	const memo = entryMemo.get(binPath);
	if (memo !== undefined) return memo;
	const resolved = resolveEntry(binPath);
	entryMemo.set(binPath, resolved);
	return resolved;
}

/** The entry every spawn path uses: an explicit one (tests) wins, else the memoized resolver. */
function entryFor(explicit?: string | null): string | null {
	const entry = explicit !== undefined ? explicit : resolveZeroshotEntry();
	return entry && isFile(entry) ? entry : null;
}

/**
 * One blocking zeroshot CLI call with the module's spawn hygiene (node + the resolved CLI entry,
 * shell:false, hidden, timeboxed) — the conductor's run_status/run_logs/resume_run/stop_run tools
 * and the version probe all run through here. Never throws.
 *
 * The prompt travels as ONE argv element: no shell string concat, no quoting layer — a multi-word
 * steering prompt reaches zeroshot verbatim, and quotes/dashes/`&` inside it are inert text.
 */
export function runZeroshot(
	args: string[],
	timeoutMs = 10_000,
	opts: { entry?: string | null } = {}
): { ok: boolean; stdout: string; stderr: string } {
	try {
		const entry = entryFor(opts.entry);
		if (!entry) return { ok: false, stdout: '', stderr: ENTRY_UNRESOLVED };
		const r = spawnSync(process.execPath, [entry, ...args], {
			encoding: 'utf8',
			timeout: timeoutMs,
			shell: false,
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
		const entry = entryFor();
		if (!entry) return null; // the CLI is not installed — the probe's "absent" answer
		const r = spawnSync(process.execPath, [entry, '--version'], {
			encoding: 'utf8',
			timeout: VERSION_PROBE_TIMEOUT_MS,
			shell: false,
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

/**
 * The real runner. Spawn hygiene: node + the resolved CLI entry, shell:false — argv exact, no
 * shell layer anywhere. A spawn failure (ENOENT, a bad cwd) RESOLVES as a failed step — it never
 * unwinds the caller.
 */
export const defaultRunner: ZeroshotRunner = (args, opts) =>
	new Promise((resolve) => {
		const entry = entryFor();
		if (!entry) {
			resolve({ code: -1, stdout: '', stderr: ENTRY_UNRESOLVED });
			return;
		}
		let child: ChildProcess;
		try {
			child = spawn(process.execPath, [entry, ...args], {
				cwd: opts.cwd,
				shell: false,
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

/**
 * The settlement contract, as the task's FIRST section (before the spec body): the demand survives
 * long contexts only when it is stated up top — after a long working session the model's final
 * message follows its last turn, not an instruction buried at the bottom (the diagnosed cause of
 * runs settling with prose instead of the closing JSON block).
 */
const SETTLEMENT_HEAD = [
	'## Settlement contract (read first)',
	'',
	"Your FINAL message settles the run: it must be the closing JSON result block the run's output schema demands — raw JSON only, no prose, no markdown fences.",
	'When the work is done and verified (checks/tests green), settle immediately with that block; never end with a plain-text summary.',
	''
].join('\n');

/** The markdown file the CLI consumes: the item's spec, its target, and how to finish. */
export function composeSpec(
	item: Pick<WorkItem, 'publicId' | 'title' | 'spec' | 'targetProject'> & { sfe?: WorkItem['sfe'] },
	processContract?: string | null
): string {
	const sfe = item.sfe;
	const sfeLine = sfe ? [sfe.surface?.name, sfe.feature?.name, sfe.entity?.name].filter(Boolean).join(' › ') : '';
	return [
		`# ${item.title.trim()}`,
		'',
		SETTLEMENT_HEAD,
		item.spec.trim(),
		'',
		'## Target project',
		'',
		item.targetProject ? item.targetProject : '(none — work in the current directory)',
		'',
		...(sfeLine
			? [
					'## Composition (SFE)',
					'',
					`sfeLine`,
					"The project's composition map is at .monster/sfe.json — read it if it exists.",
					''
				]
			: []),
		...(processContract ? [processContract.trim(), ''] : []),
		'## Instructions',
		'',
		// Re-statement of the settlement contract: the old wording here ("finish with a short summary")
		// is what taught workers to end in prose and miss the closing block.
		'Work inside the current directory. When the work is done and verified, finish immediately with the closing JSON result block — not a prose summary.',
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
	/** Epoch ms of the last sign of life from the cluster (a stdout chunk). The idle watchdog reads it. */
	lastActivityAt: number;
	/** The item's run dir and the result file the CLI was told to write — the watchdog's evidence. */
	dir: string;
	resultFile: string;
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

/** The wired sink, for the sibling pi engine (pirun.ts) — it emits through the same seam. */
export function currentRunEventSink(): RunEventSink | null {
	return runEventSink;
}

/** The wired recap writer, for the sibling pi engine (pirun.ts) — its settles recap the same way. */
export function currentRecapWriter(): RecapWriter | null {
	return recapWriter;
}

/** A live stdout line for the item's activity feed: clipped, LF-split, rate-limited to ~5/s. */
export function emitRunLog(
	publicId: string,
	runId: number,
	chunk: string,
	state: { lastAt: number; dropped: number }
): void {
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

/**
 * Capture the run's real token/cost spend into the outcome before it settles: zeroshot's telemetry
 * artifact when it carries totals, the run ledger's pi event stream otherwise (a corrected
 * run-N.telemetry.json is written beside the artifact). The stamp lands on the outcome's own
 * receipt — verdict folds (error/warning) ride on top, never lost. A capture miss leaves the
 * receipt untouched, never fails the run.
 */
function withRunTelemetry(runRowId: number, outcome: RunOutcome, itemDir: string, zeroshotDir?: string): RunOutcome {
	const r = outcome.receipt;
	const receipt = r && typeof r === 'object' && !Array.isArray(r) ? (r as ZeroshotReceipt) : null;
	const capture = collectRunTelemetry({ runRowId, zeroshotRunId: receiptRunId(receipt), itemDir, zeroshotDir });
	const stamped = withTelemetryUsage(receipt, capture);
	return stamped === receipt ? outcome : { ...outcome, receipt: stamped };
}

/** Fold the classifier's verdict into what gets stored: the receipt as-is, plus a summary from stdout
 * when the receipt carries none (v7 receipts don't), plus the error/warning when the verdict carries one
 * (the warning is how a settlement-miss pass says so honestly — see receipt.ts). */
function outcomeFromClassified(
	c: { status: RunOutcome['status']; summary: string | null; error: string | null; warning?: string },
	receipt: ZeroshotReceipt | null,
	stdout: string
): RunOutcome {
	const summary = receiptSummary(receipt) ?? c.summary ?? (stdout.trim().slice(-400) || null);
	return {
		status: c.status,
		runId: receiptRunId(receipt),
		receipt: {
			...receipt,
			...(summary ? { summary } : {}),
			...(c.error ? { error: c.error } : {}),
			...(c.warning ? { warning: c.warning } : {})
		}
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
	// The idle watchdog's two facts are filled once the run dir is known (below).
	const entry: LiveRun = {
		pid: undefined,
		kill: () => {},
		abortReason: null,
		database,
		lastActivityAt: Date.now(),
		dir: '',
		resultFile: ''
	};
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
		// The idle watchdog reads these back: a cluster that has gone quiet is settled from its own
		// result file (or its own verification), not left holding the only slot until the rope.
		entry.dir = dir;
		entry.resultFile = resultFile;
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
				onStdout: (chunk) => {
					entry.lastActivityAt = Date.now();
					emitRunLog(item.publicId, runId, chunk, logState);
				}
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
		return settled(finishRun(runId, withRunTelemetry(runId, outcome, dir, deps.zeroshotDir), database));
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
	/** Injected for tests; defaults to ~/.zeroshot (the run ledger dir run-telemetry reads). */
	zeroshotDir?: string;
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

// ——— The idle watchdog (2026-12-10) ———
// Observed: run 35's cluster reported TASK_COMPLETED + a passing VALIDATION_RESULT at 3.5 minutes
// (its own ledger, ~/.zeroshot/binary-wave-97.db), then went completely silent — no result file,
// no exit — while the ledger row said "running" for another 45 minutes. The CLI is only expected to
// exit; nothing here ever asked whether the cluster had finished. This is the fix: a run that has
// produced no output for STALL_MS is settled from its own evidence, and its process is stopped, so
// the slot frees in minutes instead of at the rope.

/** How long a run may be silent before the watchdog settles it (a cluster's own steps are seconds apart). */
export const STALL_MS = 5 * 60_000;

/** A run the watchdog may settle: ledger id plus the facts it needs. */
export interface StalledRun {
	runId: number;
	kill: () => void;
	/** Settle the run with this outcome, exactly as the normal path would. */
	settle: (outcome: RunOutcome) => RunSummary | null;
}

/** The verdict a finished-but-silent cluster left in its own ledger: done when it validated, else null. */
export interface ClusterVerdict {
	status: 'done' | 'failed';
	summary: string | null;
	error: string | null;
	warning?: string;
	runId: string | null;
}

/**
 * Read a cluster's own ledger (~/.zeroshot/<clusterId>.db) for a terminal verdict:
 * a VALIDATION_RESULT or TASK_COMPLETED is a pass; TASK_FAILED without one is a failure.
 * Returns null when the file is missing, unreadable, or says nothing terminal yet.
 */
export function readClusterVerdict(clusterId: string, zeroshotDir?: string): ClusterVerdict | null {
	if (!/^[^/\\]+$/.test(clusterId) || clusterId.includes('..')) return null;
	const dir = zeroshotDir ?? path.join(os.homedir(), '.zeroshot');
	const dbPath = path.join(dir, `${clusterId}.db`);
	if (!fs.existsSync(dbPath)) return null;
	try {
		const ledger = new DatabaseSync(dbPath, { readOnly: true });
		const rows = ledger
			.prepare(
				"SELECT topic, sender, content_text, timestamp FROM messages WHERE topic IN ('VALIDATION_RESULT','AGENT_LIFECYCLE','IMPLEMENTATION_READY') ORDER BY id"
			)
			.all() as Array<{ topic: string; sender: string; content_text: string; timestamp: number }>;
		ledger.close();
		const validation = rows.filter((r) => r.topic === 'VALIDATION_RESULT').at(-1);
		const completed =
			rows.filter((r) => r.topic === 'AGENT_LIFECYCLE' && /TASK_COMPLETED/.test(r.content_text)).length > 0;
		const failed = rows.filter((r) => r.topic === 'AGENT_LIFECYCLE' && /TASK_FAILED/.test(r.content_text)).length > 0;
		if (validation) {
			const line = `Validation passed: ${String(validation.content_text).replace(/\s+/g, ' ').slice(0, 240)}`;
			return {
				status: 'done',
				summary: line,
				error: null,
				warning:
					'the cluster validated the work, then stopped reporting before writing its result file — settled from its own ledger (the worker went quiet; the run was stopped)',
				runId: clusterId
			};
		}
		if (completed) {
			return {
				status: 'done',
				summary: 'The cluster reported completion in its own ledger.',
				error: null,
				warning: 'the cluster reported completion but wrote no result file — settled from its own ledger',
				runId: clusterId
			};
		}
		if (failed) {
			const last = rows.filter((r) => r.topic === 'AGENT_LIFECYCLE').at(-1);
			return {
				status: 'failed',
				summary: null,
				error: `cluster reported TASK_FAILED: ${String(last?.content_text ?? '').slice(0, 200)}`,
				runId: clusterId
			};
		}
		return null;
	} catch {
		return null;
	}
}

/** The newest zeroshot ledger written at or after `since` — how a silent run's cluster is found. */
export function newestClusterSince(since: number, zeroshotDir?: string): string | null {
	const dir = zeroshotDir ?? path.join(os.homedir(), '.zeroshot');
	try {
		let best: { id: string; m: number } | null = null;
		for (const f of fs.readdirSync(dir)) {
			if (!f.endsWith('.db') || f.includes('-shm') || f.includes('-wal')) continue;
			const m = fs.statSync(path.join(dir, f)).mtimeMs;
			if (m < since) continue;
			if (!best || m > best.m) best = { id: f.slice(0, -3), m };
		}
		return best?.id ?? null;
	} catch {
		return null;
	}
}

/**
 * Settle every live run that has gone silent past `stallMs`, from its own evidence, and stop its
 * process so the slot frees. Called from the processor's tick; returns how many were settled.
 * Order of evidence: the result file the CLI was told to write, then the cluster's own ledger
 * (a passing VALIDATION_RESULT or TASK_COMPLETED is a pass, TASK_FAILED is a failure), then a
 * plain "stalled" failure that names the silence — never a silent hang.
 */
export function settleStalledRuns(
	database: DatabaseSync = db(),
	opts: { now?: number; stallMs?: number; zeroshotDir?: string } = {}
): number {
	const now = opts.now ?? Date.now();
	const stallMs = opts.stallMs ?? STALL_MS;
	let settled = 0;
	for (const [runId, entry] of [...live.entries()]) {
		if (now - entry.lastActivityAt < stallMs) continue;
		const row = database
			.prepare(
				'SELECT r.startedAt, w.publicId, w.title FROM runs r JOIN work_items w ON w.id = r.workItemId WHERE r.id = ?'
			)
			.get(runId) as { startedAt?: string; publicId?: string; title?: string } | undefined;
		const startedMs = row?.startedAt ? Date.parse(row.startedAt) : NaN;
		let outcome: RunOutcome | null = null;
		// (1) the result file the CLI was told to write — its own receipt, classified normally
		if (entry.resultFile && fs.existsSync(entry.resultFile)) {
			try {
				const receipt = parseReceipt(fs.readFileSync(entry.resultFile, 'utf8'));
				outcome = outcomeFromClassified(classifyRun(0, receipt, '', ''), receipt, '');
			} catch {
				/* fall through to the ledger */
			}
		}
		// (2) the cluster's own ledger, found by "newest one written since this run started"
		if (!outcome && Number.isFinite(startedMs)) {
			const clusterId = newestClusterSince(startedMs - 60_000, opts.zeroshotDir);
			const verdict = clusterId ? readClusterVerdict(clusterId, opts.zeroshotDir) : null;
			if (verdict) {
				outcome = {
					status: verdict.status,
					runId: verdict.runId,
					receipt: verdict.error
						? { error: verdict.error }
						: { summary: verdict.summary, warning: verdict.warning, settledBy: 'idle-watchdog' }
				};
			}
		}
		// (3) nothing proves anything — say exactly that
		if (!outcome) {
			outcome = {
				status: 'failed',
				runId: null,
				receipt: {
					error: `stalled: no output from the cluster for ${Math.round(stallMs / 60_000)} min — stopped the run`
				}
			};
		}
		try {
			entry.kill();
		} catch {
			/* already gone */
		}
		live.delete(runId);
		try {
			finishRun(runId, outcome, database);
			settled++;
		} catch {
			/* the ledger refused — leave it to the next tick */
		}
	}
	// Recover the ledger mapping for every settled run whose row never learned its cluster id —
	// branch (3) above closes them as plain failures, but the cluster ledger exists and the whole
	// read side (/session, /logs, the terminal, the chat seed) keys off runs.runId. Early-outs on
	// the first query when nothing is orphaned, so a healthy board pays one SELECT per tick.
	try {
		mapOrphanRunLedgers(database, opts.zeroshotDir ? { zeroshotDir: opts.zeroshotDir } : {});
	} catch {
		/* a mapping miss must never break the settle */
	}
	return settled;
}

// ——— Orphaned ledger mapping (2026-12-15) ———
// A run that settles with no terminal evidence (the stall watchdog's branch 3) closes with
// `runId: null` — and then its cluster ledger, which DOES exist and holds the whole transcript,
// is unreachable: /session, /logs, the terminal and the chat seed all key off `runs.runId`.
// The mapping is recoverable: every cluster ledger's first system message names the item title,
// and its timestamps sit in a tight window around the run's start. This sweep claims each
// unclaimed ledger for the orphan whose title matches and whose start is nearest — the same
// rule a person would apply by hand.

interface LedgerHead {
	id: string;
	firstTs: number;
	lastTs: number;
	head: string;
}

/** Head text (first rows) + first/last timestamps of one cluster ledger, or null when unreadable/empty. */
function ledgerHead(dbPath: string): LedgerHead | null {
	try {
		const ledger = new DatabaseSync(dbPath, { readOnly: true });
		try {
			const span = ledger.prepare('SELECT MIN(timestamp) AS first, MAX(timestamp) AS last FROM messages').get() as
				| { first: number | null; last: number | null }
				| undefined;
			if (!span || span.first === null || span.first === undefined) return null;
			const rows = ledger
				.prepare('SELECT content_text, content_data FROM messages ORDER BY timestamp, rowid LIMIT 15')
				.all() as Array<{ content_text: unknown; content_data: unknown }>;
			let head = '';
			for (const row of rows) {
				if (typeof row.content_text === 'string') head += ` ${row.content_text}`;
				else if (typeof row.content_data === 'string') {
					try {
						const outer = JSON.parse(row.content_data) as { line?: unknown };
						if (typeof outer?.line === 'string' && outer.line.includes('"text"')) {
							const parsed = JSON.parse(outer.line) as { message?: { content?: Array<{ type: string; text?: string }> } };
							for (const part of parsed.message?.content ?? []) {
								if (part.type === 'text') head += ` ${part.text}`;
							}
						}
					} catch {
						/* unreadable rows are skipped; the title lives in more than one row */
					}
				}
			}
			return { id: dbPath.slice(dbPath.lastIndexOf(path.sep) + 1, -3), firstTs: Number(span.first), lastTs: Number(span.last ?? span.first), head: head.slice(0, 4000) };
		} finally {
			ledger.close();
		}
	} catch {
		return null;
	}
}

/**
 * Claim one unclaimed cluster ledger per settled run row whose `runId` is still null — matched
 * by the item title in the ledger's head and the tightest start-time window (start −60 s to
 * +15 min). Never claims a ledger another run row already holds. Returns how many rows mapped.
 */
export function mapOrphanRunLedgers(
	database: DatabaseSync = db(),
	opts: { zeroshotDir?: string } = {}
): number {
	const orphans = database
		.prepare(
			`SELECT r.id AS id, r.startedAt AS startedAt, w.title AS title, w.spec AS spec
			 FROM runs r JOIN work_items w ON w.id = r.workItemId
			 WHERE r.runId IS NULL AND r.status != 'running' AND r.startedAt IS NOT NULL
			 ORDER BY r.startedAt ASC`
		)
		.all() as Array<{ id: number; startedAt: string; title: string; spec: string }>;
	if (orphans.length === 0) return 0;

	const dir = opts.zeroshotDir ?? path.join(os.homedir(), '.zeroshot');
	const claimed = new Set<string>(
		(database.prepare('SELECT DISTINCT runId FROM runs WHERE runId IS NOT NULL').all() as Array<{ runId: unknown }>)
			.map((r) => String(r.runId))
	);

	const heads: LedgerHead[] = [];
	try {
		for (const f of fs.readdirSync(dir)) {
			if (!f.endsWith('.db') || f.includes('-shm') || f.includes('-wal')) continue;
			const id = f.slice(0, -3);
			if (claimed.has(id)) continue;
			const head = ledgerHead(path.join(dir, f));
			if (head) heads.push(head);
		}
	} catch {
		return 0;
	}

	let mapped = 0;
	for (const orphan of orphans) {
		const startedMs = Date.parse(orphan.startedAt);
		if (!Number.isFinite(startedMs)) continue;
		const titleNeedle = orphan.title.slice(0, 60).toLowerCase();
		const specNeedle = orphan.spec.slice(0, 60).toLowerCase();
		let best: { id: string; delta: number } | null = null;
		for (const h of heads) {
			if (claimed.has(h.id)) continue;
			const delta = h.firstTs - startedMs;
			if (delta < -60_000 || delta > 15 * 60_000) continue;
			const head = h.head.toLowerCase();
			if (!head.includes(titleNeedle) && !head.includes(specNeedle)) continue;
			if (!best || delta < best.delta) best = { id: h.id, delta };
		}
		if (!best) continue;
		database.prepare('UPDATE runs SET runId = ? WHERE id = ? AND runId IS NULL').run(best.id, orphan.id);
		claimed.add(best.id);
		mapped++;
	}
	return mapped;
}
