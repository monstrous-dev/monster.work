import { randomUUID } from 'node:crypto';
import type { DatabaseSync, SQLOutputValue } from 'node:sqlite';
import { db } from '$lib/server/db';
import { parseReceipt, receiptError, receiptSummary } from '$lib/server/receipt';
import {
	STATUSES,
	type BoardCounts,
	type RunStatus,
	type RunSummary,
	type WorkItem,
	type WorkItemDetail,
	type WorkItemStatus,
	type WorkItemWithRun,
	type ZeroshotProfile,
	type ZeroshotReceipt
} from '$lib/types';

// ——— Work items and their run ledger ———
// Thin rows over the three tables in db.ts. Every function takes the database so tests run on
// :memory: and never touch ~/.monster.work. Soft deletes: `deletedAt` is set, rows never go.

type Row = Record<string, SQLOutputValue>;

const str = (v: SQLOutputValue | undefined): string => String(v ?? '');
const num = (v: SQLOutputValue | undefined): number => Number(v);
const nullable = (v: SQLOutputValue | undefined): string | null => (v === null || v === undefined ? null : String(v));

/** The latest run of each item, joined with an r_ prefix so nothing clashes with work_items. */
const LATEST_RUN_SELECT = `SELECT w.*, r.id AS r_id, r.runId AS r_runId, r.status AS r_status, r.receipt AS r_receipt,
	r.startedAt AS r_startedAt, r.finishedAt AS r_finishedAt
	FROM work_items w
	LEFT JOIN runs r ON r.id = (SELECT MAX(id) FROM runs WHERE workItemId = w.id)`;

function toRun(r: Row): RunSummary {
	const receipt: ZeroshotReceipt | null = parseReceipt(nullable(r.receipt));
	return {
		id: num(r.id),
		workItemId: num(r.workItemId),
		runId: nullable(r.runId),
		status: str(r.status) as RunStatus,
		summary: receiptSummary(receipt),
		error: receiptError(receipt),
		startedAt: str(r.startedAt),
		finishedAt: nullable(r.finishedAt)
	};
}

function toRunFromJoin(r: Row): RunSummary | null {
	if (r.r_id === null || r.r_id === undefined) return null;
	return toRun({
		id: r.r_id,
		workItemId: r.id,
		runId: r.r_runId,
		status: r.r_status,
		receipt: r.r_receipt,
		startedAt: r.r_startedAt,
		finishedAt: r.r_finishedAt
	});
}

function toWorkItem(r: Row): WorkItem {
	return {
		id: num(r.id),
		publicId: str(r.publicId),
		title: str(r.title),
		spec: str(r.spec),
		targetProject: nullable(r.targetProject),
		// Added in schema v2: rows that predate it read NULL, which the runner treats as "no flag".
		profile: nullable(r.profile) as ZeroshotProfile | null,
		status: str(r.status) as WorkItemStatus,
		runId: nullable(r.runId),
		createdAt: str(r.createdAt),
		updatedAt: str(r.updatedAt)
	};
}

function toWorkItemWithRun(r: Row): WorkItemWithRun {
	return { ...toWorkItem(r), latestRun: toRunFromJoin(r) };
}

function itemWhere(where: string, param: string | number, database: DatabaseSync): WorkItemWithRun | null {
	const r = database.prepare(`${LATEST_RUN_SELECT} WHERE w.${where} = ? AND w.deletedAt IS NULL`).get(param);
	return r ? toWorkItemWithRun(r) : null;
}

export function createWorkItem(
	input: {
		title: string;
		spec: string;
		targetProject?: string | undefined;
		profile?: string | undefined;
	},
	database: DatabaseSync = db()
): WorkItem {
	const now = new Date().toISOString();
	const r = database
		.prepare(
			`INSERT INTO work_items (publicId, title, spec, targetProject, profile, status, createdAt, updatedAt)
			 VALUES (?, ?, ?, ?, ?, 'intake', ?, ?)`
		)
		.run(randomUUID(), input.title, input.spec, input.targetProject ?? null, input.profile ?? null, now, now);
	const item = itemWhere('id', Number(r.lastInsertRowid), database);
	if (!item) throw new Error(`work item #${Number(r.lastInsertRowid)} vanished right after insert`);
	return item;
}

export function getWorkItemByPublicId(publicId: string, database: DatabaseSync = db()): WorkItemWithRun | null {
	return itemWhere('publicId', publicId, database);
}

export function listWorkItems(database: DatabaseSync = db(), limit = 200): WorkItemWithRun[] {
	return database
		.prepare(`${LATEST_RUN_SELECT} WHERE w.deletedAt IS NULL ORDER BY w.updatedAt DESC LIMIT ?`)
		.all(limit)
		.map(toWorkItemWithRun);
}

export function getWorkItemDetail(publicId: string, database: DatabaseSync = db()): WorkItemDetail | null {
	const item = getWorkItemByPublicId(publicId, database);
	if (!item) return null;
	return { ...item, runs: listRunsForItem(item.id, database) };
}

/** Soft delete: the row stays, every read hides it. Returns the item as it was, or null when unknown. */
export function softDeleteWorkItem(publicId: string, database: DatabaseSync = db()): WorkItemWithRun | null {
	const item = getWorkItemByPublicId(publicId, database);
	if (!item) return null;
	database
		.prepare('UPDATE work_items SET deletedAt = ?, updatedAt = ? WHERE id = ?')
		.run(new Date().toISOString(), new Date().toISOString(), item.id);
	return item;
}

export function boardCounts(database: DatabaseSync = db()): BoardCounts {
	const counts: BoardCounts = { intake: 0, running: 0, review: 0, done: 0, failed: 0, total: 0 };
	for (const row of database
		.prepare(`SELECT status, COUNT(*) AS n FROM work_items WHERE deletedAt IS NULL GROUP BY status`)
		.all()) {
		const status = str(row.status) as WorkItemStatus;
		if ((STATUSES as readonly string[]).includes(status)) {
			const n = num(row.n);
			counts[status] = n;
			counts.total += n;
		}
	}
	return counts;
}

// ——— runs ———

export function getRun(id: number, database: DatabaseSync = db()): RunSummary | null {
	const r = database.prepare('SELECT * FROM runs WHERE id = ?').get(id);
	return r ? toRun(r) : null;
}

export function listRunsForItem(workItemId: number, database: DatabaseSync = db()): RunSummary[] {
	return database.prepare('SELECT * FROM runs WHERE workItemId = ? ORDER BY id DESC').all(workItemId).map(toRun);
}

export function hasLiveRun(workItemId: number, database: DatabaseSync = db()): boolean {
	return database.prepare(`SELECT 1 FROM runs WHERE workItemId = ? AND status = 'running' LIMIT 1`).get() !== undefined;
}

/** The ledger row exists before the child does, so a crash mid-spawn still reads as a failed run, never a phantom. */
export function startRun(workItemId: number, database: DatabaseSync = db()): RunSummary {
	const now = new Date().toISOString();
	const r = database
		.prepare(`INSERT INTO runs (workItemId, status, startedAt) VALUES (?, 'running', ?)`)
		.run(workItemId, now);
	database.prepare(`UPDATE work_items SET status = 'running', updatedAt = ? WHERE id = ?`).run(now, workItemId);
	return getRun(num(r.lastInsertRowid), database)!;
}

export interface RunOutcome {
	status: RunStatus;
	/** zeroshot's own run id, once the receipt named it. */
	runId: string | null;
	/** The receipt (plus an `error` field when things went wrong); stored as JSON text. */
	receipt: unknown;
}

/** Record how a run ended and let the item's status mirror it. */
export function finishRun(runId: number, outcome: RunOutcome, database: DatabaseSync = db()): RunSummary | null {
	const now = new Date().toISOString();
	database.exec('BEGIN');
	try {
		database
			.prepare(`UPDATE runs SET status = ?, runId = ?, receipt = ?, finishedAt = ? WHERE id = ?`)
			.run(outcome.status, outcome.runId, JSON.stringify(outcome.receipt ?? null), now, runId);
		database
			.prepare(
				`UPDATE work_items SET status = ?, runId = ?, updatedAt = ?
			 WHERE id = (SELECT workItemId FROM runs WHERE id = ?)`
			)
			.run(outcome.status, outcome.runId, now, runId);
		database.exec('COMMIT');
	} catch (e) {
		database.exec('ROLLBACK');
		throw e;
	}
	return getRun(runId, database);
}
