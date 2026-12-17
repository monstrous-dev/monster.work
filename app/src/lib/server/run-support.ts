import fs from 'node:fs';
import path from 'node:path';
import type { DatabaseSync } from 'node:sqlite';
import { db } from '$lib/server/db';
import { env } from '$lib/server/env';
import type { LiveRun, RunSummary, WorkItem } from '$lib/types';

// ——— Shared run seams (extracted from the zeroshot engine's removal, 2026-12-17) ———
// The pi runtime (pirun.ts) is the only execution engine, but its settle path needs the same
// module-level seams the zeroshot adapter owned: the spec composition, the target-folder
// resolution, the live-activity log emitter, the recap writer and run-event sink wired in by
// hooks.server.ts, and the { run, done } handle shape. This module is those seams, engine-free.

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

/** The markdown file the run consumes: the item's spec, its target, and how to finish. */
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

/** Where the run works: the item's target project when it names a real directory, else the home. */
export function resolveCwd(targetProject: string | null, home: string = env.home): { cwd: string } | { error: string } {
	if (!targetProject) return { cwd: home };
	try {
		if (fs.statSync(targetProject).isDirectory()) return { cwd: targetProject };
	} catch {
		/* not there — fall through to the error */
	}
	return { error: `target project is not a directory: ${targetProject}` };
}

/**
 * The recap writer (recap.ts writeRecapForRun), wired in by hooks.server.ts. Null in tests: a
 * settled run then simply gets no hamster notes.
 */
export type RecapWriter = (runId: number, database: DatabaseSync) => Promise<unknown>;
let recapWriter: RecapWriter | null = null;

export function setRecapWriter(fn: RecapWriter | null): void {
	recapWriter = fn;
}

/** The wired recap writer — a settling run recaps through this seam. */
export function currentRecapWriter(): RecapWriter | null {
	return recapWriter;
}

/**
 * The run-event sink (the workbench's outcome cards + live activity), wired in by hooks.server.ts.
 * The item hub gets every event; the home canvas mirrors the settle.
 */
export interface RunEventSink {
	onRunLog: (publicId: string, runId: number, line: string) => void;
	onRunSettled: (publicId: string, run: RunSummary) => void;
}
let runEventSink: RunEventSink | null = null;

export function setRunEventSink(sink: RunEventSink | null): void {
	runEventSink = sink;
}

/** The wired sink — every engine's logs and settles emit through this one seam. */
export function currentRunEventSink(): RunEventSink | null {
	return runEventSink;
}

/** A live log line for the item's activity feed: clipped, LF-split, rate-limited to ~5/s. */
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

/** The handle every starter returns: the ledger row plus the promise of its settle. */
export interface RunHandle {
	run: RunSummary;
	/** Resolves when the ledger has the outcome (tests await it; the API route ignores it). */
	done: Promise<RunSummary | null>;
}

/**
 * The runs the ledger calls live right now — GET /api/harness and GET /api/inflight's data. This
 * is ledger truth, not process truth: a run row stuck on "running" (a crash mid-run) is settled
 * by the boot reconciliation at startup, so between boots this list is the honest in-flight set.
 */
export function liveRunRows(database: DatabaseSync = db()): LiveRun[] {
	try {
		const rows = database
			.prepare(
				`SELECT r.id, r.startedAt, w.publicId, w.title FROM runs r JOIN work_items w ON w.id = r.workItemId
				 WHERE r.status = 'running' ORDER BY r.id DESC`
			)
			.all() as Array<Record<string, unknown>>;
		return rows.map((r) => ({
			id: Number(r.id),
			publicId: String(r.publicId),
			title: String(r.title),
			startedAt: String(r.startedAt)
		}));
	} catch {
		return [];
	}
}

// ——— The pi run's durable log ———
// Zeroshot kept its run record in ~/.zeroshot/<runId>.db; a pi run's equivalent is a plain-text
// log beside the spec and receipt: <itemsDir>/<publicId>/run-<id>.pilog.txt, one line per bridged
// session event, appended as the walk emits them. Durable across restarts, readable without a
// model call — it is the /logs endpoint's source for engine 'pi' runs (emitRunLog's SSE is the
// live view; this file is the durable one).

/** The pi run log's path: <itemsDir>/<publicId>/run-<id>.pilog.txt (beside the spec and receipt). */
export function piRunLogPath(itemsDir: string, publicId: string, runId: number): string {
	return path.join(itemsDir, publicId, `run-${runId}.pilog.txt`);
}

/** Append one log line (newline-terminated). Never throws — a log must not break a run. */
export function appendPiRunLog(itemsDir: string, publicId: string, runId: number, line: string): void {
	try {
		fs.mkdirSync(path.join(itemsDir, publicId), { recursive: true });
		fs.appendFileSync(piRunLogPath(itemsDir, publicId, runId), `${line}\n`, 'utf8');
	} catch {
		/* the item dir always exists by emit time; a failed append drops a line, never a run */
	}
}

// ——— The live pi session-file resolver ———
// During a run the transcript lives in the runner's in-flight session (the receipt that names the
// file is only written at settle). The runner registers a resolver at boot; the /session page and
// the /logs tail ask it for LIVE runs, then fall back to the receipt.
let piSessionFileResolver: ((runId: number) => string | null) | null = null;

/** The runner registers this once at module init (a live run's session file, or null). */
export function setPiSessionFileResolver(fn: (runId: number) => string | null): void {
	piSessionFileResolver = fn;
}

/** The session file for a LIVE pi run; null when the run isn't executing in this process. */
export function piSessionFileForRun(runId: number): string | null {
	try {
		return piSessionFileResolver?.(runId) ?? null;
	} catch {
		return null;
	}
}
