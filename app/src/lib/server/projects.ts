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
	return { id: num(r.id), name: str(r.name), path: str(r.path), devCommand: r.devCommand === null ? null : str(r.devCommand), createdAt: str(r.createdAt) };
}

export function listProjects(database: DatabaseSync = db(), includeHidden = false): RegisteredProject[] {
	const where = includeHidden ? '' : 'WHERE hidden = 0';
	return database.prepare(`SELECT * FROM projects ${where} ORDER BY name COLLATE NOCASE`).all().map(toProject);
}

/** The registered project a target names or paths, or null when it is neither. Names match
 *  exactly, case-insensitively; paths match separator-normalized (the registry stores forward
 *  slashes, callers may say either). The path match wins when a name doubles as another path. */
export function findRegisteredProject(target: string, database: DatabaseSync = db()): RegisteredProject | null {
	const byPath = database
		.prepare(
			"SELECT * FROM projects WHERE REPLACE(path, CHAR(92), '/') COLLATE NOCASE = REPLACE(?, CHAR(92), '/') LIMIT 1"
		)
		.get(target);
	if (byPath) return toProject(byPath);
	const byName = database.prepare('SELECT * FROM projects WHERE name COLLATE NOCASE = ? LIMIT 1').get(target);
	return byName ? toProject(byName) : null;
}

export function isRegisteredProject(target: string, database: DatabaseSync = db()): boolean {
	return findRegisteredProject(target, database) !== null;
}

export function registerProject(body: unknown, database: DatabaseSync = db()): RegisterOutcome {
	const parsed = RegisterInput.safeParse(body);
	if (!parsed.success) return { ok: false, status: 400, error: describeZodIssues(parsed.error.issues) };
	const { name, path: rawPath } = parsed.data;
	const candidate = path.resolve(rawPath).replace(/\\/g, '/');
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

/** Unregister. Refused only while a RUN is live on the folder — captured/queued work is fine: it
 *  just hides until the project is back. Nothing is ever deleted: disconnect is a read-scope move. */
export function deleteProject(
	id: number,
	database: DatabaseSync = db()
): { ok: true } | { ok: false; status: number; error: string } {
	const row = database.prepare('SELECT * FROM projects WHERE id = ?').get(id);
	if (!row) return { ok: false, status: 404, error: `no project #${id}` };
	const project = toProject(row);
	const live = database
		.prepare(
			`SELECT COUNT(*) AS n FROM runs r JOIN work_items w ON w.id = r.workItemId
			 WHERE REPLACE(w.targetProject, CHAR(92), '/') COLLATE NOCASE = REPLACE(?, CHAR(92), '/') AND r.status = 'running'`
		)
		.get(project.path);
	if (num((live as { n: SQLOutputValue } | undefined)?.n) > 0) {
		return { ok: false, status: 409, error: `a run is live on "${project.name}" — stop it before disconnecting` };
	}
	database.prepare('DELETE FROM projects WHERE id = ?').run(id);
	return { ok: true };
}

/**
 * The mailbox's read scope: items with NO target, or a target that is registered. A disconnected
 * project's rows stay in the ledger untouched — they simply never surface until the project is
 * registered again, at which point every view shows them as if nothing happened. Separators are
 * normalized on both sides: the registry stores forward slashes, items may say either.
 */
export function registeredScopeSQL(alias = 'w'): string {
	// registered AND visible: a hidden project (the demo, via Settings → Demo) drops out of the
	// board, the backlog, the feed and the counts without its data being touched.
	return `(${alias}.targetProject IS NULL OR REPLACE(${alias}.targetProject, '\\', '/') COLLATE NOCASE IN (SELECT REPLACE(path, CHAR(92), '/') FROM projects WHERE hidden = 0))`;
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
			 GROUP BY REPLACE(w.targetProject, CHAR(92), '/') COLLATE NOCASE`
		)
		.all() as Row[];
	const map = new Map<string, ProjectInsights>();
	for (const r of rows) {
		const key = str(r.path).replace(/\\/g, '/').toLowerCase();
		map.set(key, {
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
	const key = (v: string) => v.replace(/\\/g, '/').toLowerCase();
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
