import { randomUUID } from 'node:crypto';
import type { DatabaseSync, SQLOutputValue } from 'node:sqlite';
import { db } from '$lib/server/db';
import { listEventsForItem, recordEvent } from '$lib/server/events';
import { forgetProposal, getProposal, isDirectory, isProposing, needsPick } from '$lib/server/proposals';
import { isRegisteredProject, registeredScopeSQL } from '$lib/server/projects';
import { peekSteering } from '$lib/server/steering';
import { getWorkTypeSettings } from '$lib/server/work-types';
import { parseReceipt, receiptError, receiptSummary } from '$lib/server/receipt';
import { parseSfeAssignment, serializeSfeAssignment } from '$lib/server/sfe';
import { assignSfeInBackground, enqueueSfeScan } from '$lib/server/sfe-jobs';
import { isSfeToolEnabled } from '$lib/server/tools';
import { receiptUsage } from '$lib/server/run-telemetry';
import { receiptArtifactPath } from '$lib/server/run-artifact';
import {
	DELIVERY_LEVELS,
	STATUSES,
	type BoardCounts,
	type BoardItem,
	type DeliveryLevel,
	type ErrorReason,
	type ItemPhase,
	type RunStatus,
	type RecentRun,
	type RunLedgerEntry,
	type RunSummary,
	type SfeAssignment,
	type UrgentReason,
	type WorkItem,
	type WorkItemDetail,
	type WorkItemStatus,
	type WorkItemWithRun,
	type ZeroshotProfile,
	type ZeroshotReceipt
} from '$lib/types';

// ——— Work items and their run ledger ———
// Thin rows over the tables in db.ts. Every function takes the database so tests run on
// :memory: and never touch ~/.monster.work. Soft deletes: `deletedAt` is set, rows never go.
//
// One pass "enriches" items into the Inbox's board rows (read state, urgency, phase, proposal),
// so every tab, the counts, the work page and the conductor's get_item read the same truth.

type Row = Record<string, SQLOutputValue>;

const str = (v: SQLOutputValue | undefined): string => String(v ?? '');
const num = (v: SQLOutputValue | undefined): number => Number(v);
const nullable = (v: SQLOutputValue | undefined): string | null => (v === null || v === undefined ? null : String(v));

// ——— the session hand-off (2026-12-10): a done item gifts its conversation to the project ———
// Wired at boot (hooks.server.ts) so this module never imports the pi runtime — the setRecapWriter
// pattern. The writer forks the item's newest pi session file into pi's native per-project store;
// this side records the fork path and stays idempotent (one hand-off per item, ever).
let forkItemSession: ((publicId: string, title: string, projectPath: string) => string | null) | null = null;

export function setSessionHandoffWriter(
	fn: (publicId: string, title: string, projectPath: string) => string | null
): void {
	forkItemSession = fn;
}

/** Fork the item's conversation into the project's pi store when it lands done. Best-effort, never throws. */
export function handOffItemSession(workItemId: number, database: DatabaseSync = db()): void {
	try {
		const row = database
			.prepare('SELECT publicId, title, targetProject, handoffSessionFile FROM work_items WHERE id = ?')
			.get(workItemId) as Row | undefined;
		if (!row || row.handoffSessionFile !== null || !forkItemSession) return;
		const projectPath = nullable(row.targetProject);
		if (!projectPath) return;
		const file = forkItemSession(str(row.publicId), str(row.title), projectPath);
		if (file) database.prepare('UPDATE work_items SET handoffSessionFile = ? WHERE id = ?').run(file, workItemId);
		// The SFE tool, when enabled, keeps the project map current after work lands: the run just
		// changed files, so queue a background rescan (never blocking the settle; a sidebar
		// notification appears when the refreshed map differs).
		if (isSfeToolEnabled(database)) {
			try {
				const project = database
					.prepare(
						`SELECT id, name FROM projects WHERE REPLACE(path, CHAR(92), '/') COLLATE NOCASE = REPLACE(?, CHAR(92), '/') LIMIT 1`
					)
					.get(projectPath) as { id: number; name: string } | undefined;
				enqueueSfeScan({ projectId: project?.id ?? null, projectName: project?.name, projectPath }, 'run-done', {
					database
				});
			} catch (e) {
				console.warn('[monster.work] SFE refresh after done failed:', e instanceof Error ? e.message : e);
			}
		}
	} catch (e) {
		console.warn('[monster.work] session hand-off failed (the item still closes):', e instanceof Error ? e.message : e);
	}
}

/**
 * Attach the Surface · Core Feature · Entity from the project's map when the SFE tool is enabled.
 * Best-effort: a scan/read failure never blocks intake or classification; returns null when nothing
 * was assigned (tool off, no target project, or a bad folder).
 */
export function assignSfeForItem(
	workItemId: number,
	input: { title: string; spec: string; targetProject: string | null },
	database: DatabaseSync = db()
): SfeAssignment | null {
	if (!isSfeToolEnabled(database)) return null;
	if (!input.targetProject) return null;
	try {
		const out = assignSfeInBackground(input.targetProject, { title: input.title, spec: input.spec }, { database });
		database
			.prepare('UPDATE work_items SET sfe = ?, updatedAt = ? WHERE id = ?')
			.run(serializeSfeAssignment(out.assignment), new Date().toISOString(), workItemId);
		return out.assignment;
	} catch (e) {
		console.warn('[monster.work] SFE assignment failed:', e instanceof Error ? e.message : e);
		return null;
	}
}

/** Classifying this long with no proposal at all → attention (ADR-0010). */
export const STALLED_CLASSIFY_MS = 5 * 60_000;

/** How a refusal is written on the item; the Errors tab keys on the prefix. */
export const REFUSAL_PREFIX = 'run refused:';

const ACTIVE: ReadonlySet<string> = new Set(['captured', 'classifying', 'queued', 'running', 'review']);
const FINISHED: ReadonlySet<string> = new Set(['done', 'dropped']);

/** The latest run of each item, joined with an r_ prefix so nothing clashes with work_items. */
const LATEST_RUN_SELECT = `SELECT w.*, r.id AS r_id, r.runId AS r_runId, r.status AS r_status, r.receipt AS r_receipt,
	r.startedAt AS r_startedAt, r.finishedAt AS r_finishedAt
	FROM work_items w
	LEFT JOIN runs r ON r.id = (SELECT MAX(id) FROM runs WHERE workItemId = w.id)`;

function toRun(r: Row, itemPublicId?: SQLOutputValue): RunSummary {
	const receipt = parseReceipt(nullable(r.receipt));
	// The receipt artifact on disk: named only when the row carries the item's publicId (the joins do;
	// the runs table itself does not know it). Null keeps every plain-runs-row caller honest.
	const publicId = itemPublicId === undefined ? null : str(itemPublicId) || null;
	return {
		id: num(r.id),
		workItemId: num(r.workItemId),
		runId: nullable(r.runId),
		status: str(r.status) as RunStatus,
		summary: receiptSummary(receipt),
		error: receiptError(receipt),
		startedAt: str(r.startedAt),
		finishedAt: nullable(r.finishedAt),
		receipt,
		usage: receiptUsage(receipt),
		artifactPath: publicId ? receiptArtifactPath(publicId, num(r.id)) : null
	};
}

function toRunFromJoin(r: Row): RunSummary | null {
	if (r.r_id === null || r.r_id === undefined) return null;
	return toRun(
		{
			id: r.r_id,
			workItemId: r.id,
			runId: r.r_runId,
			status: r.r_status,
			receipt: r.r_receipt,
			startedAt: r.r_startedAt,
			finishedAt: r.r_finishedAt
		},
		r.publicId
	);
}

/** `["a","b"]` (JSON) → ['a', 'b']; anything unreadable reads as no dependencies. */
export function parseIdList(s: string | null | undefined): string[] {
	if (!s) return [];
	try {
		const p: unknown = JSON.parse(s);
		return Array.isArray(p) ? p.filter((v): v is string => typeof v === 'string' && v !== '') : [];
	} catch {
		return [];
	}
}

export function formatIdList(ids: ReadonlyArray<string>): string {
	return JSON.stringify([...new Set(ids.map((p) => p.trim()).filter(Boolean))]);
}

function deliveryLevelOf(v: SQLOutputValue | undefined): DeliveryLevel {
	const s = str(v) || 'leave-local';
	return (DELIVERY_LEVELS as readonly string[]).includes(s) ? (s as DeliveryLevel) : 'leave-local';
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
		deliveryLevel: deliveryLevelOf(r.deliveryLevel),
		deliverySet: num(r.deliverySet) === 1,
		graphVersionId: r.graphVersionId === null || r.graphVersionId === undefined ? null : num(r.graphVersionId),
		// Schema v10: the done gate's fork of this conversation into pi's native project store.
		handoffSessionFile: nullable(r.handoffSessionFile),
		// Schema v12: the Surface · Core Feature · Entity attachment (null until assigned).
		sfe: parseSfeAssignment(nullable(r.sfe)),
		lastRunNote: nullable(r.lastRunNote),
		readAt: nullable(r.readAt),
		recap: nullable(r.recap),
		blockedBy: parseIdList(nullable(r.blockedBy)),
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

export interface CreateWorkItemInput {
	title: string;
	spec: string;
	targetProject?: string | undefined;
	profile?: string | undefined;
	deliveryLevel?: string | undefined;
	/** publicIds of items this one waits on; unknown ids are refused here too. */
	blockedBy?: ReadonlyArray<string> | undefined;
	/** The Surface · Core Feature · Entity attachment, when already assigned (manual or tool). */
	sfe?: SfeAssignment | null | undefined;
}

/** A new item is `captured`: filed, unread, not classified — the processor takes it from there. */
export function createWorkItem(input: CreateWorkItemInput, database: DatabaseSync = db()): WorkItem {
	const now = new Date().toISOString();
	const publicId = randomUUID();
	const blockedBy = input.blockedBy ? formatIdList(input.blockedBy) : '[]';
	if (input.blockedBy && input.blockedBy.length > 0) {
		const known = new Set(
			database
				.prepare(`SELECT publicId FROM work_items WHERE deletedAt IS NULL`)
				.all()
				.map((r) => str((r as Row).publicId))
		);
		const unknown = input.blockedBy.filter((p) => !known.has(p));
		if (unknown.length > 0) throw new Error(`unknown work item(s) in blockedBy: ${unknown.join(', ')}`);
	}
	const r = database
		.prepare(
			`INSERT INTO work_items (publicId, title, spec, targetProject, profile, status, deliveryLevel, deliverySet, blockedBy, sfe, createdAt, updatedAt)
			 VALUES (?, ?, ?, ?, ?, 'captured', ?, ?, ?, ?, ?, ?)`
		)
		.run(
			publicId,
			input.title,
			input.spec,
			input.targetProject ?? null,
			input.profile ?? null,
			deliveryLevelOf(input.deliveryLevel),
			input.deliveryLevel ? 1 : 0,
			blockedBy,
			serializeSfeAssignment(input.sfe ?? null),
			now,
			now
		);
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

export function softDeleteWorkItem(publicId: string, database: DatabaseSync = db()): WorkItemWithRun | null {
	const item = getWorkItemByPublicId(publicId, database);
	if (!item) return null;
	database
		.prepare('UPDATE work_items SET deletedAt = ?, updatedAt = ? WHERE id = ?')
		.run(new Date().toISOString(), new Date().toISOString(), item.id);
	return item;
}

// ——— the board: every live item as the Inbox sees it ———

/** Every VISIBLE non-deleted item with its latest run, newest first (createdAt, then id). Visible =
 *  no target, or a registered one — a disconnected project's rows stay in the ledger, out of sight. */
export function readItems(database: DatabaseSync = db(), limit = 500): WorkItemWithRun[] {
	return database
		.prepare(
			`${LATEST_RUN_SELECT} WHERE w.deletedAt IS NULL AND ${registeredScopeSQL('w')} ORDER BY w.createdAt DESC, w.id DESC LIMIT ?`
		)
		.all(limit)
		.map(toWorkItemWithRun);
}

/**
 * The Inbox's row: read state, why the item is urgent or in error, its live phase, the remembered
 * proposal and who it holds up. Pure over the items it is given — the server's tabs and the
 * client's derive from the same fields (tabs.ts). `now` is injectable so the 5-minute rule is
 * tested against fixed timestamps.
 */
export function enrichBoard(items: ReadonlyArray<WorkItemWithRun>, now: () => number = Date.now): BoardItem[] {
	const byPublicId = new Map(items.map((i) => [i.publicId, i] as const));
	// Dependencies: who is waited on by an active item (→ blocking).
	const blocking = new Set<string>();
	for (const i of items) {
		if (!ACTIVE.has(i.status)) continue;
		for (const target of i.blockedBy) blocking.add(target);
	}
	return items.map((item): BoardItem => {
		const urgent: UrgentReason[] = [];
		const errors: ErrorReason[] = [];
		if (item.status === 'review') urgent.push('awaiting-approval');
		if (item.status === 'failed') errors.push('run-failed');
		if (item.lastRunNote?.startsWith(REFUSAL_PREFIX)) errors.push('run-refused');
		if (item.status === 'classifying' && needsPick(item.id)) urgent.push('needs-pick');
		if (
			item.status === 'classifying' &&
			!getProposal(item.id) &&
			now() - Date.parse(item.updatedAt) > STALLED_CLASSIFY_MS
		) {
			urgent.push('classifying-stalled');
		}
		if (item.blockedBy.some((p) => !FINISHED.has(byPublicId.get(p)?.status ?? 'dropped'))) urgent.push('blocked');
		if (blocking.has(item.publicId) && !FINISHED.has(item.status)) urgent.push('blocking');
		const phase: ItemPhase | null =
			item.status === 'running' ? 'running' : item.status === 'review' ? 'awaiting-approval' : null;
		return {
			...item,
			unread: item.status !== 'dropped' && item.readAt === null,
			urgent,
			errors,
			phase,
			proposal: item.status === 'captured' || item.status === 'classifying' ? getProposal(item.id) : null,
			blocks: items.filter((i) => ACTIVE.has(i.status) && i.blockedBy.includes(item.publicId)).map((i) => i.publicId)
		};
	});
}

/** One item, enriched, with its ledger, its Updates and whether a proposal is out. */
export function getWorkItemDetail(publicId: string, database: DatabaseSync = db()): WorkItemDetail | null {
	const item = getWorkItemByPublicId(publicId, database);
	if (!item) return null;
	// Enrich against the whole live board, never the item alone: `blocked` needs the blocker's
	// status (the byPublicId lookup) and `blocking` needs whoever waits on this item — a single-item
	// list can never produce either, so an item's own page would contradict its Inbox row.
	const enriched = enrichBoard(readItems(database)).find((i) => i.id === item.id) ?? enrichBoard([item])[0];
	return {
		...enriched,
		blocks: readItems(database)
			.filter((i) => ACTIVE.has(i.status) && i.blockedBy.includes(item.publicId))
			.map((i) => i.publicId),
		steeringNote: peekSteering(publicId, database),
		runs: listRunsForItem(item.id, database),
		events: listEventsForItem(item.id, database),
		proposing: isProposing(item.id)
	};
}

/** Counts by status, plus the nav badge: every unread item that is not closed. */
export function boardCounts(database: DatabaseSync = db()): BoardCounts {
	const counts: BoardCounts = {
		captured: 0,
		classifying: 0,
		queued: 0,
		running: 0,
		review: 0,
		done: 0,
		failed: 0,
		dropped: 0,
		total: 0,
		unread: 0
	};
	const rows = database
		.prepare(
			`SELECT w.status, COUNT(*) AS n, SUM(CASE WHEN w.readAt IS NULL AND w.status != 'dropped' THEN 1 ELSE 0 END) AS u
			 FROM work_items w WHERE w.deletedAt IS NULL AND ${registeredScopeSQL('w')} GROUP BY w.status`
		)
		.all();
	for (const row of rows) {
		const status = str(row.status);
		counts.unread += num(row.u);
		if ((STATUSES as readonly string[]).includes(status)) {
			const n = num(row.n);
			counts[status as WorkItemStatus] = n;
			counts.total += n;
		}
	}
	return counts;
}

// ——— item setters (each one bumps updatedAt) ———

function touch(database: DatabaseSync, id: number): void {
	database.prepare('UPDATE work_items SET updatedAt = ? WHERE id = ?').run(new Date().toISOString(), id);
}

/** Mark an item read — the work page load calls this. Only ever sets: an item already read keeps its readAt. */
export function markRead(publicId: string, database: DatabaseSync = db()): void {
	database
		.prepare('UPDATE work_items SET readAt = COALESCE(readAt, ?) WHERE publicId = ?')
		.run(new Date().toISOString(), publicId);
}

export function setItemStatus(workItemId: number, status: WorkItemStatus, database: DatabaseSync = db()): void {
	database.prepare('UPDATE work_items SET status = ? WHERE id = ?').run(status, workItemId);
	touch(database, workItemId);
}

/** Why the last run ended without a pass, a refusal, or a gate decision. */
export function setLastRunNote(workItemId: number, note: string | null, database: DatabaseSync = db()): void {
	database.prepare('UPDATE work_items SET lastRunNote = ? WHERE id = ?').run(note, workItemId);
	touch(database, workItemId);
}

/** The processor could not start a run (no CLI, a bad target): said on the item, which stays queued for the person. */
export function refuseRun(workItemId: number, reason: string, database: DatabaseSync = db()): void {
	setLastRunNote(workItemId, `${REFUSAL_PREFIX} ${reason}`, database);
}

export function setRecap(workItemId: number, recap: string, database: DatabaseSync = db()): void {
	database.prepare('UPDATE work_items SET recap = ? WHERE id = ?').run(recap, workItemId);
	touch(database, workItemId);
}

/**
 * Choose the delivery level (intake, the work page, the conductor). Allowed until the work is
 * running or finished. Setting `leave-local` on an item parked at the delivery gate ends the
 * gate: nothing leaves the machine, so there is nothing to approve.
 */
export function setDeliveryLevel(
	publicId: string,
	level: DeliveryLevel,
	database: DatabaseSync = db()
): WorkItemWithRun {
	if (!(DELIVERY_LEVELS as readonly string[]).includes(level))
		throw new Error(`unknown delivery level "${level}" — one of ${DELIVERY_LEVELS.join(', ')}`);
	const item = getWorkItemByPublicId(publicId, database);
	if (!item) throw new WorkItemNotFound(publicId);
	if (item.status === 'running') throw new Error(`"${item.title}" is running — wait for the run to finish`);
	if (item.status === 'done' || item.status === 'dropped') throw new Error(`"${item.title}" is already ${item.status}`);
	database.exec('BEGIN');
	try {
		database.prepare('UPDATE work_items SET deliveryLevel = ?, deliverySet = 1 WHERE id = ?').run(level, item.id);
		touch(database, item.id);
		if (item.status === 'review' && item.latestRun?.status === 'done' && level === 'leave-local') {
			database.prepare(`UPDATE work_items SET status = 'done', lastRunNote = NULL WHERE id = ?`).run(item.id);
			recordEvent(item.id, 'note', 'delivery set to leave-local — nothing leaves the machine', { database });
			handOffItemSession(item.id, database);
		}
		database.exec('COMMIT');
	} catch (e) {
		database.exec('ROLLBACK');
		throw e;
	}
	return getWorkItemByPublicId(publicId, database)!;
}

/**
 * Make this item wait on `blockedBy` (publicIds). Unknown or deleted publicIds and the item
 * itself are refused. An item with unfinished targets is never auto-started (ADR-0010).
 */
export function setDependencies(
	publicId: string,
	blockedBy: ReadonlyArray<string>,
	database: DatabaseSync = db()
): WorkItemWithRun {
	const item = getWorkItemByPublicId(publicId, database);
	if (!item) throw new WorkItemNotFound(publicId);
	const wanted = [...new Set(blockedBy.map((p) => p.trim()).filter(Boolean))];
	if (wanted.includes(publicId)) throw new Error('an item cannot block itself');
	if (wanted.length > 0) {
		const known = new Set(
			database
				.prepare(`SELECT publicId FROM work_items WHERE deletedAt IS NULL`)
				.all()
				.map((r) => str((r as Row).publicId))
		);
		const unknown = wanted.filter((p) => !known.has(p));
		if (unknown.length > 0) throw new Error(`unknown work item(s): ${unknown.join(', ')}`);
	}
	database.prepare('UPDATE work_items SET blockedBy = ? WHERE id = ?').run(formatIdList(wanted), item.id);
	touch(database, item.id);
	return getWorkItemByPublicId(publicId, database)!;
}

/**
 * The yes on a classification — the person's (the work page) or the processor's: pin the
 * profile, the target and the work type's ACTIVE graph version (chief parity: items keep the
 * version they were queued with), queue the item, forget the proposal. Only a captured/classifying item
 * can be confirmed; a target that is not a folder is refused before it can become a run's cwd.
 */
export function confirmClassification(
	publicId: string,
	profile: ZeroshotProfile,
	targetProject: string | null | undefined,
	database: DatabaseSync = db()
): WorkItemWithRun {
	const item = getWorkItemByPublicId(publicId, database);
	if (!item) throw new WorkItemNotFound(publicId);
	if (item.status !== 'captured' && item.status !== 'classifying') {
		throw new Error(`"${item.title}" is already ${item.status}`);
	}
	const target = targetProject?.trim() || item.targetProject || null;
	if (target && !isRegisteredProject(target, database)) {
		throw new Error(`project is not registered: ${target} — register it at /projects first`);
	}
	if (target && !isDirectory(target)) throw new Error(`target project is not a directory: ${target}`);
	// The work type's delivery default applies only when the person never chose a level themselves.
	const settings = getWorkTypeSettings(profile, database);
	const level = item.deliverySet ? item.deliveryLevel : settings.deliveryLevel;
	database.exec('BEGIN');
	try {
		database
			.prepare(
				`UPDATE work_items SET profile = ?, targetProject = ?, deliveryLevel = ?, status = 'queued', lastRunNote = NULL,
				 graphVersionId = (SELECT currentVersionId FROM work_type_graphs WHERE key = ?) WHERE id = ?`
			)
			.run(profile, target, level, profile, item.id);
		touch(database, item.id);
		database.exec('COMMIT');
	} catch (e) {
		database.exec('ROLLBACK');
		throw e;
	}
	forgetProposal(item.id);
	// The SFE tool, when enabled, always attaches the item to a Surface · Core Feature · Entity
	// once a target project is known — including projects the classifier inferred.
	if (target && isSfeToolEnabled(database) && (!item.sfe || target !== item.targetProject)) {
		assignSfeForItem(item.id, { title: item.title, spec: item.spec, targetProject: target }, database);
	}
	return getWorkItemByPublicId(publicId, database)!;
}

/** Close an item by hand: status `dropped` (closed). Refused while a run is live — finishRun would overwrite it. */
export function dropItem(publicId: string, database: DatabaseSync = db()): WorkItemWithRun {
	const item = getWorkItemByPublicId(publicId, database);
	if (!item) throw new WorkItemNotFound(publicId);
	if (item.status === 'running') throw new Error(`"${item.title}" is running — stop the run first`);
	database.exec('BEGIN');
	try {
		database
			.prepare(`UPDATE work_items SET status = 'dropped', lastRunNote = 'dropped by hand' WHERE id = ?`)
			.run(item.id);
		touch(database, item.id);
		database.exec('COMMIT');
	} catch (e) {
		database.exec('ROLLBACK');
		throw e;
	}
	return getWorkItemByPublicId(publicId, database)!;
}

export class WorkItemNotFound extends Error {
	constructor(publicId: string) {
		super(`work item ${publicId} not found`);
		this.name = 'WorkItemNotFound';
	}
}

// ——— runs ———

export function getRun(id: number, database: DatabaseSync = db()): RunSummary | null {
	// Joined so the run names its artifact on disk (items/<publicId>/run-<id>.zsresult.json).
	const r = database
		.prepare(
			'SELECT r.*, w.publicId AS itemPublicId FROM runs r JOIN work_items w ON w.id = r.workItemId WHERE r.id = ?'
		)
		.get(id) as Row | undefined;
	return r ? toRun(r, r.itemPublicId) : null;
}

/** A recent run with the raw summary/error the sentence is built from — server-side only; the API strips them. */
export type RecentRunRecord = RecentRun & { summary: string | null; error: string | null };

export type RunLedgerRow = RunLedgerEntry & { targetProject: string | null };

/** Every run across every visible item, newest first — the /runs ledger (chief parity). */
export function listAllRuns(limit = 200, database: DatabaseSync = db()): RunLedgerRow[] {
	const rows = database
		.prepare(
			`SELECT r.*, w.publicId AS itemPublicId, w.title AS itemTitle, w.profile, w.targetProject,
					(w.readAt IS NULL AND w.status != 'dropped') AS unread
				 FROM runs r JOIN work_items w ON w.id = r.workItemId
				 WHERE w.deletedAt IS NULL AND ${registeredScopeSQL('w')}
				 ORDER BY COALESCE(r.finishedAt, r.startedAt) DESC, r.id DESC LIMIT ?`
		)
		.all(limit) as Row[];
	return rows.map((row) => {
		const run = toRun({ ...row, workItemId: num(row.workItemId) }, row.itemPublicId);
		const profile = row.profile === null || row.profile === undefined ? null : str(row.profile);
		return {
			...run,
			itemPublicId: str(row.itemPublicId),
			itemTitle: str(row.itemTitle),
			profile,
			archetype: profile ?? 'default',
			durationMs: run.finishedAt && run.startedAt ? Date.parse(run.finishedAt) - Date.parse(run.startedAt) : null,
			reason: run.error ?? run.summary ?? null,
			targetProject: row.targetProject === null || row.targetProject === undefined ? null : str(row.targetProject)
		};
	});
}

/** The last finished runs across all items, newest first, with the item they belong to (the settings page's Recent runs). */
export function recentRuns(limit = 5, database: DatabaseSync = db()): RecentRunRecord[] {
	return database
		.prepare(
			`SELECT r.*, w.publicId AS itemPublicId, w.title AS itemTitle
			 FROM runs r JOIN work_items w ON w.id = r.workItemId
			 WHERE r.status != 'running' AND w.deletedAt IS NULL
			 ORDER BY r.finishedAt DESC, r.id DESC LIMIT ?`
		)
		.all(limit)
		.map((r) => {
			const row = r as Row;
			const run = toRun(row, row.itemPublicId);
			return {
				id: run.id,
				runId: run.runId,
				status: run.status,
				summary: run.summary,
				error: run.error,
				startedAt: run.startedAt,
				finishedAt: run.finishedAt,
				itemPublicId: str(row.itemPublicId),
				itemTitle: str(row.itemTitle),
				sentence: ''
			};
		});
}

export function listRunsForItem(workItemId: number, database: DatabaseSync = db()): RunSummary[] {
	return database
		.prepare(
			'SELECT r.*, w.publicId AS itemPublicId FROM runs r JOIN work_items w ON w.id = r.workItemId WHERE r.workItemId = ? ORDER BY r.id DESC'
		)
		.all(workItemId)
		.map((r) => {
			const row = r as Row;
			return toRun(row, row.itemPublicId);
		});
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
	database
		.prepare(`UPDATE work_items SET status = 'running', lastRunNote = NULL, updatedAt = ? WHERE id = ?`)
		.run(now, workItemId);
	return getRun(num(r.lastInsertRowid), database)!;
}

export interface RunOutcome {
	status: RunStatus;
	/** zeroshot's own run id, once the receipt named it. */
	runId: string | null;
	/** The receipt (plus an `error` field when things went wrong); stored as JSON text. */
	receipt: unknown;
}

/** What a run's verdict means for the item: a pass beyond leave-local waits at the delivery gate. */
export function statusForRun(runStatus: RunStatus, deliveryLevel: DeliveryLevel): WorkItemStatus {
	if (runStatus === 'done') return deliveryLevel === 'leave-local' ? 'done' : 'review';
	return runStatus; // 'review' | 'failed'
}

/**
 * Record how a run ended: the ledger row, the item's status and note, and the one feed row the
 * milestone deserves (passed, failed, or the gate). A run that is written twice (stopped by the
 * shutdown, then by its own executor) keeps its first milestone — the ledger row still takes the
 * latest receipt.
 */
export function finishRun(runId: number, outcome: RunOutcome, database: DatabaseSync = db()): RunSummary | null {
	const now = new Date().toISOString();
	const receipt =
		typeof outcome.receipt === 'object' && outcome.receipt !== null ? (outcome.receipt as ZeroshotReceipt) : null;
	database.exec('BEGIN');
	try {
		const row = database
			.prepare(
				`SELECT r.status, r.workItemId, w.deliveryLevel FROM runs r JOIN work_items w ON w.id = r.workItemId WHERE r.id = ?`
			)
			.get(runId) as Row | undefined;
		if (!row) {
			database.exec('ROLLBACK');
			return null;
		}
		const wasLive = str(row.status) === 'running';
		database
			.prepare(`UPDATE runs SET status = ?, runId = ?, receipt = ?, finishedAt = ? WHERE id = ?`)
			.run(outcome.status, outcome.runId, JSON.stringify(outcome.receipt ?? null), now, runId);
		if (wasLive) {
			const workItemId = num(row.workItemId);
			const level = deliveryLevelOf(row.deliveryLevel);
			const itemStatus = statusForRun(outcome.status, level);
			const summary = receiptSummary(receipt);
			const error =
				receiptError(receipt) ?? 'zeroshot reported a failure without a plain summary — see the raw receipt';
			const label = `run #${runId}`;
			const note =
				outcome.status === 'failed' ? error : outcome.status === 'review' ? 'the run paused for a review' : null;
			database
				.prepare(`UPDATE work_items SET status = ?, runId = ?, lastRunNote = ?, updatedAt = ? WHERE id = ?`)
				.run(itemStatus, outcome.runId, note, now, workItemId);
			if (outcome.status === 'done' && itemStatus === 'review') {
				recordEvent(workItemId, 'awaiting-approval', `delivery ${level} awaits your approval — ${label} passed`, {
					database
				});
			} else if (outcome.status === 'done') {
				recordEvent(workItemId, 'passed', summary ? `${label} passed — ${summary}` : `${label} passed`, { database });
				// leave-local runs close the item without a gate — the hand-off fires here too.
				handOffItemSession(workItemId, database);
			} else if (outcome.status === 'review') {
				recordEvent(
					workItemId,
					'awaiting-approval',
					summary ? `${label} paused for review — ${summary}` : `${label} paused for review`,
					{
						database
					}
				);
			} else if (outcome.status === 'failed') {
				recordEvent(workItemId, 'failed', `${label} failed: ${error}`, { database });
			}
		}
		database.exec('COMMIT');
	} catch (e) {
		database.exec('ROLLBACK');
		throw e;
	}
	return getRun(runId, database);
}
