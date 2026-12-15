// How many zeroshot clusters may run at once.
//
// Why this exists (2026-12-09): five clusters ran concurrently against ONE working tree because the
// manual POST /api/items/:id/run skipped the processor's own single-slot rule. Five agents editing
// the same files interleaved their edits (72 files touched, half the features unfinished). The
// processor was already one-at-a-time; the gap was that nothing else asked.
//
// So the cap lives here, in one place, and BOTH paths read it: the processor's tick and the manual
// run route. Default 1 (a serial queue; each run owns the tree). A person who knows their work items
// touch disjoint files may raise it to 2-4 in Settings → Runtime.

import type { DatabaseSync } from 'node:sqlite';
import { db } from '$lib/server/db';

/** The setting key, shared with the settings API and the UI. */
export const MAX_CONCURRENT_KEY = 'maxConcurrentRuns';

/** What the setting may be: one serial slot, or up to eight for genuinely disjoint work. */
export const MAX_CONCURRENT_MIN = 1;
export const MAX_CONCURRENT_MAX = 8;

/** The default: one run at a time — every run owns the working tree, and the tree is shared. */
export const MAX_CONCURRENT_DEFAULT = 1;

/** A whole number inside the allowed range, or null when the input is not one. */
export function parseMaxConcurrent(value: unknown): number | null {
	const n = typeof value === 'number' ? value : typeof value === 'string' ? Number(value) : NaN;
	if (!Number.isInteger(n)) return null;
	if (n < MAX_CONCURRENT_MIN || n > MAX_CONCURRENT_MAX) return null;
	return n;
}

/** The cap in force: the stored setting when valid, the default otherwise. Never throws. */
export function getMaxConcurrentRuns(database: DatabaseSync = db()): number {
	try {
		const row = database.prepare('SELECT value FROM settings WHERE key = ?').get(MAX_CONCURRENT_KEY) as
			{ value?: unknown } | undefined;
		return parseMaxConcurrent(row?.value) ?? MAX_CONCURRENT_DEFAULT;
	} catch {
		return MAX_CONCURRENT_DEFAULT;
	}
}

/** Store the cap. Returns the value in force after the write (the stored one, or the default on a bad input). */
export function setMaxConcurrentRuns(value: unknown, database: DatabaseSync = db()): number {
	const n = parseMaxConcurrent(value);
	if (n === null) return getMaxConcurrentRuns(database);
	database
		.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value')
		.run(MAX_CONCURRENT_KEY, String(n));
	return n;
}

/** How many runs hold a slot right now — a `running` ledger row is the truth, whoever started it. */
export function runningRunCount(database: DatabaseSync = db()): number {
	try {
		const row = database.prepare("SELECT COUNT(*) AS n FROM runs WHERE status = 'running'").get() as
			{ n?: unknown } | undefined;
		const n = Number(row?.n ?? 0);
		return Number.isFinite(n) ? n : 0;
	} catch {
		return 0;
	}
}

/** True when one more run may start. The one predicate both the processor and the manual route ask. */
export function canStartAnotherRun(database: DatabaseSync = db()): boolean {
	return runningRunCount(database) < getMaxConcurrentRuns(database);
}

/**
 * A live run on this project's tree? One cluster per working tree, whatever the cap allows:
 * runs on DIFFERENT projects may go in parallel up to the cap, runs on the SAME project
 * always queue behind each other (2026-12-09: five clusters on one tree interleaved their edits).
 * A null target (no project) never blocks — it owns no tree.
 */
export function hasLiveRunOnProject(targetProject: string | null, database: DatabaseSync = db()): boolean {
	if (!targetProject) return false;
	try {
		const row = database
			.prepare(
				`SELECT COUNT(*) AS n FROM runs r JOIN work_items w ON w.id = r.workItemId
				 WHERE r.status = 'running'
				   AND REPLACE(w.targetProject, CHAR(92), '/') COLLATE NOCASE = REPLACE(?, CHAR(92), '/')`
			)
			.get(targetProject) as { n?: unknown } | undefined;
		return Number(row?.n ?? 0) > 0;
	} catch {
		return false;
	}
}

/** The sentence a refusal shows — the cap, the reason, and where to change it. */
export function capRefusalMessage(database: DatabaseSync = db()): string {
	const cap = getMaxConcurrentRuns(database);
	const slots = cap === 1 ? '1 run slot is' : `${cap} run slots are`;
	return `${slots} taken — a run owns the working tree while it works. Wait for one to finish, or raise the limit in Settings → Runtime.`;
}
