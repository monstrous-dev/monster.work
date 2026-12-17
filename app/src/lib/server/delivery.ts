import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { db } from '$lib/server/db';
import { graphGateFor } from '$lib/server/graph-gates';
import { recordEvent } from '$lib/server/events';
import { getWorkItemByPublicId, handOffItemSession, setItemStatus, setLastRunNote } from '$lib/server/workitems';
import type { DeliveryLevel, DeliveryResult, RunSummary, WorkItemWithRun } from '$lib/types';

// ——— The delivery gate (ADR-0008, thin) ———
// leave-local is the default and never gates. Every other level parks a passing run in `review`
// — "Delivery <level> awaits your yes" — and nothing leaves the machine before Approve. The
// adapters, honestly: `push` is real (commit the target project's working tree, push its
// upstream); `pr` and `ship` are approved and committed locally, but this build ships no adapter
// for them yet — the result says so (`stub: true`), chief's own precedent. Reject sends the item
// back to `queued` for the person; the processor never restarts a run on its own.

/** Levels whose adapter is not wired in this build. */
export const STUB_LEVELS: ReadonlySet<DeliveryLevel> = new Set(['pr', 'ship']);

/** How a failed or stub delivery is noted on the item. */
export const GATE_PREFIX = 'delivery gate:';

export interface GitResult {
	code: number;
	stdout: string;
	stderr: string;
}

export type GitRunner = (args: string[], cwd: string) => Promise<GitResult>;

const execFileAsync = promisify(execFile);

/** The real git: one argument list per call, never a shell, a two-minute rope. */
export const defaultGit: GitRunner = async (args, cwd) => {
	try {
		const { stdout, stderr } = await execFileAsync('git', args, {
			cwd,
			encoding: 'utf8',
			windowsHide: true,
			timeout: 120_000,
			maxBuffer: 4 * 1024 * 1024
		});
		return { code: 0, stdout, stderr };
	} catch (e) {
		const err = e as { code?: number | string; stdout?: string; stderr?: string; killed?: boolean };
		return { code: typeof err.code === 'number' ? err.code : -1, stdout: err.stdout ?? '', stderr: err.stderr ?? '' };
	}
};

function tail(s: string, n = 400): string {
	return s.trim().slice(-n);
}

export interface DeliverContext {
	title: string;
	publicId: string;
}

/**
 * Deliver finished work at `level` from the target project's folder. Never throws: every
 * failure — not a repository, nothing to push, a refused push — comes back as `ok: false` with
 * git's own words.
 */
export async function deliver(
	level: DeliveryLevel,
	cwd: string | null,
	ctx: DeliverContext,
	git: GitRunner = defaultGit
): Promise<DeliveryResult> {
	if (level === 'leave-local') {
		return {
			level,
			ok: true,
			stub: false,
			summary: 'leave-local — the work stays in the target project; nothing leaves the machine'
		};
	}
	if (!cwd) {
		return {
			level,
			ok: false,
			stub: false,
			summary: 'the item names no target project — there is nothing to deliver from'
		};
	}
	const inside = await git(['rev-parse', '--is-inside-work-tree'], cwd);
	if (inside.code !== 0 || inside.stdout.trim() !== 'true') {
		return { level, ok: false, stub: false, summary: `${cwd} is not a git repository — nothing left the machine` };
	}

	// Commit what the run left in the working tree, then push it (push) or stop there (the stubs).
	await git(['add', '-A'], cwd);
	const commit = await git(['commit', '-m', `${ctx.title} (monster.work ${ctx.publicId})`], cwd);
	const nothingToCommit =
		commit.code !== 0 && /nothing to commit|no changes added/i.test(commit.stdout + commit.stderr);
	if (commit.code !== 0 && !nothingToCommit) {
		return { level, ok: false, stub: false, summary: `git commit failed: ${tail(commit.stderr || commit.stdout)}` };
	}
	if (STUB_LEVELS.has(level)) {
		return {
			level,
			ok: true,
			stub: true,
			summary: `${level} — approved and committed locally; this build has no ${level} adapter yet, so nothing left the machine`
		};
	}
	const push = await git(['push'], cwd);
	if (push.code !== 0) {
		return { level, ok: false, stub: false, summary: `git push failed: ${tail(push.stderr || push.stdout)}` };
	}
	return {
		level,
		ok: true,
		stub: false,
		summary: `pushed — ${tail(push.stderr || push.stdout, 160) || 'git push ok'}`
	};
}

export type GateOutcome<T> =
	{ ok: true; item: T; delivery: DeliveryResult | null } | { ok: false; status: number; error: string; item: T | null };

/** Approve the delivery gate: deliver at the item's level, and close the item when that worked. A paused pi graph walk (pirun.ts) resumes instead — its delivery node delivers, so this returns without running the adapter twice. */
export async function approveItem(
	publicId: string,
	database = db(),
	git: GitRunner = defaultGit
): Promise<GateOutcome<WorkItemWithRun>> {
	const item = getWorkItemByPublicId(publicId, database);
	if (!item) return { ok: false, status: 404, error: `work item ${publicId} not found`, item: null };
	if (item.status !== 'review') {
		return {
			ok: false,
			status: 409,
			error: `"${item.title}" is not waiting for an approval — it is ${item.status}`,
			item
		};
	}
	const gate = graphGateFor(item.id);
	if (gate) {
		gate.resolve(true);
		const run = (await gate.done) as RunSummary | null;
		const fresh = getWorkItemByPublicId(publicId, database);
		if (run && run.status === 'done') return { ok: true, item: fresh!, delivery: null };
		return {
			ok: false,
			status: 409,
			error: String(run?.receipt?.error ?? 'the resumed graph walk did not finish'),
			item: fresh
		};
	}
	const delivery = await deliver(item.deliveryLevel, item.targetProject, { title: item.title, publicId }, git);
	if (!delivery.ok) {
		setLastRunNote(item.id, `${GATE_PREFIX} ${delivery.summary}`, database);
		recordEvent(item.id, 'note', `delivery failed — ${delivery.summary}`, { database });
		return { ok: false, status: 409, error: delivery.summary, item: getWorkItemByPublicId(publicId, database)! };
	}
	database.exec('BEGIN');
	try {
		setItemStatus(item.id, 'done', database);
		setLastRunNote(item.id, delivery.stub ? `${GATE_PREFIX} ${delivery.summary}` : null, database);
		recordEvent(item.id, 'note', `approved — ${delivery.summary}`, { database });
		// The done gate's gift: the item's conversation lands in pi's native project store (2026-12-10).
		handOffItemSession(item.id, database);
		// The parked run row settles too: a gate-less approve (no walker alive — e.g. after a
		// restart) must not leave the ledger showing 'review' forever (run #22, 2026-12-17).
		database
			.prepare(`UPDATE runs SET status = 'done', finishedAt = ? WHERE id = (SELECT MAX(id) FROM runs WHERE workItemId = ? AND status = 'review')`)
			.run(new Date().toISOString(), item.id);
		database.exec('COMMIT');
	} catch (e) {
		database.exec('ROLLBACK');
		throw e;
	}
	return { ok: true, item: getWorkItemByPublicId(publicId, database)!, delivery };
}

/** Reject the gate: a paused pi graph walk settles its run failed (the person's note rides along); a classic gate sends the item back to `queued` with the reason — the person decides the next run. */
export async function rejectItem(
	publicId: string,
	note: string | undefined,
	database = db()
): Promise<GateOutcome<WorkItemWithRun>> {
	const item = getWorkItemByPublicId(publicId, database);
	if (!item) return { ok: false, status: 404, error: `work item ${publicId} not found`, item: null };
	if (item.status !== 'review') {
		return {
			ok: false,
			status: 409,
			error: `"${item.title}" is not waiting for an approval — it is ${item.status}`,
			item
		};
	}
	const gate = graphGateFor(item.id);
	if (gate) {
		gate.resolve(false, note?.trim() || undefined);
		await gate.done;
		return { ok: true, item: getWorkItemByPublicId(publicId, database)!, delivery: null };
	}
	const reason = note?.trim() || 'rejected at the delivery gate';
	database.exec('BEGIN');
	try {
		setItemStatus(item.id, 'queued', database);
		setLastRunNote(item.id, reason, database);
		recordEvent(item.id, 'note', reason, { database });
		database.exec('COMMIT');
	} catch (e) {
		database.exec('ROLLBACK');
		throw e;
	}
	return { ok: true, item: getWorkItemByPublicId(publicId, database)!, delivery: null };
}
