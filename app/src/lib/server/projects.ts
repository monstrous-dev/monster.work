import fs from 'node:fs';
import path from 'node:path';
import type { DatabaseSync, SQLOutputValue } from 'node:sqlite';
import { z } from 'zod';
import { db } from '$lib/server/db';
import { describeZodIssues } from '$lib/server/validation';
import type { RegisteredProject } from '$lib/types';

// ——— The project registry ———
// Work happens in folders; a folder must be REGISTERED before anything targets it (intake, a
// classification pick, the Chief's file_work). The registry is the app's map of the operator's
// real projects — and the source of the Chief's context about where work lives.

type Row = Record<string, SQLOutputValue>;

const num = (v: SQLOutputValue | undefined): number => Number(v);
const str = (v: SQLOutputValue | undefined): string => String(v ?? '');

const RegisterInput = z.object({
	name: z.string().trim().min(1, 'name needs at least 1 character').max(100),
	path: z.string().trim().min(1, 'path needs at least 1 character').max(500)
});

export type RegisterOutcome = { ok: true; project: RegisteredProject } | { ok: false; status: number; error: string };

/** Same folder, written once: the registry's uniqueness is case-insensitive on Windows. */
function samePath(a: string, b: string): boolean {
	return process.platform === 'win32' ? a.toLowerCase() === b.toLowerCase() : a === b;
}

function toProject(r: Row): RegisteredProject {
	return { id: num(r.id), name: str(r.name), path: str(r.path), createdAt: str(r.createdAt) };
}

export function listProjects(database: DatabaseSync = db()): RegisteredProject[] {
	return database.prepare('SELECT * FROM projects ORDER BY name COLLATE NOCASE').all().map(toProject);
}

export function isRegisteredProject(target: string, database: DatabaseSync = db()): boolean {
	return database.prepare('SELECT 1 FROM projects WHERE path = ? COLLATE NOCASE LIMIT 1').get(target) !== undefined;
}

export function registerProject(body: unknown, database: DatabaseSync = db()): RegisterOutcome {
	const parsed = RegisterInput.safeParse(body);
	if (!parsed.success) return { ok: false, status: 400, error: describeZodIssues(parsed.error.issues) };
	const { name, path: rawPath } = parsed.data;
	const candidate = path.resolve(rawPath);
	if (!fs.existsSync(candidate) || !fs.statSync(candidate).isDirectory()) {
		return { ok: false, status: 400, error: `${candidate} is not a directory on this machine — nothing to register` };
	}
	const existing = listProjects(database).find((p) => samePath(p.path, candidate));
	if (existing) {
		return { ok: false, status: 409, error: `already registered as "${existing.name}" (${existing.path})` };
	}
	const createdAt = new Date().toISOString();
	const r = database
		.prepare('INSERT INTO projects (name, path, createdAt) VALUES (?, ?, ?)')
		.run(name, candidate, createdAt);
	const row = database.prepare('SELECT * FROM projects WHERE id = ?').get(Number(r.lastInsertRowid));
	if (!row) throw new Error(`project #${Number(r.lastInsertRowid)} vanished right after insert`);
	return { ok: true, project: toProject(row) };
}

/** Unregister. Refused while ACTIVE work items still target the folder — close them first. */
export function deleteProject(
	id: number,
	database: DatabaseSync = db()
): { ok: true } | { ok: false; status: number; error: string } {
	const row = database.prepare('SELECT * FROM projects WHERE id = ?').get(id);
	if (!row) return { ok: false, status: 404, error: `no project #${id}` };
	const project = toProject(row);
	const active = database
		.prepare(
			`SELECT COUNT(*) AS n FROM work_items
			 WHERE targetProject = ? COLLATE NOCASE
			   AND status IN ('captured', 'classifying', 'queued', 'running', 'review')
			   AND deletedAt IS NULL`
		)
		.get(project.path);
	if (num((active as { n: SQLOutputValue } | undefined)?.n) > 0) {
		return { ok: false, status: 409, error: `"${project.name}" still has active work items — close them first` };
	}
	database.prepare('DELETE FROM projects WHERE id = ?').run(id);
	return { ok: true };
}

// ——— insights: what each registered project's ledger says ———

export interface ProjectInsights {
	activeItems: number;
	totalItems: number;
	doneItems: number;
	failedItems: number;
	runs: number;
	failedRuns: number;
	lastActivity: string | null;
}

/** One row per registered project: items by state, runs and their verdicts, last movement. */
export function projectInsights(database: DatabaseSync = db()): Map<string, ProjectInsights> {
	const rows = database
		.prepare(
			`SELECT w.targetProject AS path,
				COUNT(*) AS totalItems,
				SUM(CASE WHEN w.status IN ('captured', 'classifying', 'queued', 'running', 'review') THEN 1 ELSE 0 END) AS activeItems,
				SUM(CASE WHEN w.status = 'done' THEN 1 ELSE 0 END) AS doneItems,
				SUM(CASE WHEN w.status = 'failed' THEN 1 ELSE 0 END) AS failedItems,
				SUM(CASE WHEN r.id IS NOT NULL THEN 1 ELSE 0 END) AS runs,
				SUM(CASE WHEN r.status = 'failed' THEN 1 ELSE 0 END) AS failedRuns,
				MAX(w.updatedAt) AS lastActivity
			 FROM work_items w
			 LEFT JOIN runs r ON r.id = (SELECT MAX(id) FROM runs WHERE workItemId = w.id)
			 WHERE w.deletedAt IS NULL AND w.targetProject IS NOT NULL
			 GROUP BY w.targetProject COLLATE NOCASE`
		)
		.all() as Row[];
	const map = new Map<string, ProjectInsights>();
	for (const r of rows) {
		const key = str(r.path);
		map.set(process.platform === 'win32' ? key.toLowerCase() : key, {
			activeItems: num(r.activeItems),
			totalItems: num(r.totalItems),
			doneItems: num(r.doneItems),
			failedItems: num(r.failedItems),
			runs: num(r.runs),
			failedRuns: num(r.failedRuns),
			lastActivity: r.lastActivity === null ? null : str(r.lastActivity)
		});
	}
	return map;
}

/** listProjects with each row's insights folded in — the /projects table's one read. */
export function listProjectsWithInsights(database: DatabaseSync = db()): Array<RegisteredProject & ProjectInsights> {
	const insights = projectInsights(database);
	const key = (p: string) => (process.platform === 'win32' ? p.toLowerCase() : p);
	return listProjects(database).map((p) => {
		const s = insights.get(key(p.path));
		return {
			...p,
			activeItems: s?.activeItems ?? 0,
			totalItems: s?.totalItems ?? 0,
			doneItems: s?.doneItems ?? 0,
			failedItems: s?.failedItems ?? 0,
			runs: s?.runs ?? 0,
			failedRuns: s?.failedRuns ?? 0,
			lastActivity: s?.lastActivity ?? null
		};
	});
}
