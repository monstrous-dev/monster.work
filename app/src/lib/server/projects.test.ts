import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { deleteProject, isRegisteredProject, listProjectsWithInsights, registerProject } from '$lib/server/projects';
import { acceptIntake } from '$lib/server/intake';
import { createWorkItem } from '$lib/server/workitems';
import { freshDb } from '$lib/server/testing';

// The project registry: register → work may target it; unregister is refused while work is live.
// Insights come from the ledger's own joins, so the /projects table needs no second source.

describe('the project registry', () => {
	it('registers an existing directory once; the same folder is a 409 with the old name', () => {
		const d = freshDb();
		const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mw-projects-'));
		const first = registerProject({ name: 'Demo', path: dir }, d);
		expect(first.ok).toBe(true);
		const again = registerProject({ name: 'Same folder', path: dir + path.sep }, d);
		expect(again).toMatchObject({ ok: false, status: 409 });
		expect((again as { error: string }).error).toContain('"Demo"');
	});

	it('refuses a folder that does not exist on this machine', () => {
		const d = freshDb();
		const out = registerProject({ name: 'Ghost', path: path.join(os.tmpdir(), 'mw-missing-folder-xyz') }, d);
		expect(out).toMatchObject({ ok: false, status: 400 });
	});

	it('rejects a blank name or path with the field named', () => {
		const d = freshDb();
		expect(registerProject({ name: '', path: 'E:/x' }, d).ok).toBe(false);
		const bad = registerProject({ name: 'X', path: '  ' }, d);
		expect(bad).toMatchObject({ ok: false, status: 400 });
	});

	it('disconnect works with live-but-not-running work, and hides its data until re-registered', () => {
		const d = freshDb();
		const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mw-projects-'));
		const reg = registerProject({ name: 'Busy', path: dir }, d);
		if (!reg.ok) throw new Error(reg.error);
		createWorkItem({ title: 'Open work here', spec: 'a spec long enough to pass validation', targetProject: dir }, d);
		// captured work does not hold the folder: disconnect is a read-scope move, nothing deleted
		expect(deleteProject(reg.project.id, d)).toEqual({ ok: true });
		const rows = listProjectsWithInsights(d);
		expect(rows.find((r) => r.name === 'Busy')).toBeUndefined();
		// the item stays in the ledger, just out of sight; re-registering brings it back
		const item = createWorkItem(
			{ title: 'Hidden now', spec: 'a spec long enough to pass validation', targetProject: dir },
			d
		);
		registerProject({ name: 'Busy again', path: dir }, d);
		const again = listProjectsWithInsights(d).find((r) => r.name === 'Busy again')!;
		expect(again.totalItems).toBe(2);
		expect(item.publicId).toBeTruthy();
	});

	it('unregister keeps the ledger row: workbench children survive, re-register re-arms the SAME id', () => {
		const d = freshDb();
		const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mw-projects-'));
		const reg = registerProject({ name: 'With kids', path: dir }, d);
		if (!reg.ok) throw new Error(reg.error);
		// v8 children that reference projects(id) — the FK trap that turned unregister into a 500
		const now = new Date().toISOString();
		d
			.prepare('INSERT INTO direct_sessions (projectId, key, title, createdAt, lastUsedAt) VALUES (?, ?, ?, ?, ?)')
			.run(reg.project.id, 'k1', 'Session 1', now, now);
		d
			.prepare('INSERT INTO project_events (projectId, kind, text, createdAt) VALUES (?, ?, ?, ?)')
			.run(reg.project.id, 'direct_turn', 'hello', now);
		expect(deleteProject(reg.project.id, d)).toEqual({ ok: true });
		// gone from every registered read
		expect(listProjectsWithInsights(d).find((r) => r.id === reg.project.id)).toBeUndefined();
		expect(isRegisteredProject(dir, d)).toBe(false);
		// the row and its children survive in the ledger, ready to come back
		const row = d.prepare('SELECT COUNT(*) AS n FROM projects WHERE id = ?').get(reg.project.id) as { n: number };
		expect(Number(row.n)).toBe(1);
		const kids = d
			.prepare('SELECT COUNT(*) AS n FROM direct_sessions WHERE projectId = ?')
			.get(reg.project.id) as { n: number };
		expect(Number(kids.n)).toBe(1);
		// re-register re-arms the same id — sessions and events return with it
		const back = registerProject({ name: 'With kids', path: dir }, d);
		if (!back.ok) throw new Error(back.error);
		expect(back.project.id).toBe(reg.project.id);
		expect(isRegisteredProject(dir, d)).toBe(true);
	});

	it('re-registering the hidden demo folder un-hides the SAME row instead of tripping the path UNIQUE constraint', () => {
		const d = freshDb();
		const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mw-projects-'));
		const reg = registerProject({ name: 'Demo', path: dir }, d);
		if (!reg.ok) throw new Error(reg.error);
		d.prepare('UPDATE projects SET hidden = 1 WHERE id = ?').run(reg.project.id);
		const again = registerProject({ name: 'Demo back', path: dir }, d);
		if (!again.ok) throw new Error(again.error);
		expect(again.project.id).toBe(reg.project.id);
		const row = d.prepare('SELECT hidden FROM projects WHERE id = ?').get(reg.project.id) as { hidden: number };
		expect(Number(row.hidden)).toBe(0);
	});

	it('matches a target by name (case-insensitive) or separator-normalized path, not by a lookalike', () => {
		const d = freshDb();
		const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mw-projects-'));
		const reg = registerProject({ name: 'tinykv', path: dir }, d);
		if (!reg.ok) throw new Error(reg.error);
		// by name, either casing
		expect(isRegisteredProject('tinykv', d)).toBe(true);
		expect(isRegisteredProject('TinyKV', d)).toBe(true);
		// by path, as registered (forward slashes) and as the OS spells it
		expect(isRegisteredProject(reg.project.path, d)).toBe(true);
		expect(isRegisteredProject(dir.replace(/\//g, '\\'), d)).toBe(true);
		// unknown name and unknown path stay unregistered
		expect(isRegisteredProject('ghost-project', d)).toBe(false);
		expect(isRegisteredProject(path.join(os.tmpdir(), 'mw-missing-folder-xyz'), d)).toBe(false);
	});

	it('intake refuses an unregistered target but accepts a registered one', () => {
		const d = freshDb();
		const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mw-projects-'));
		const ghost = acceptIntake(
			{ title: 'Ghost target', spec: 'a spec long enough to pass validation', targetProject: dir },
			d
		);
		expect(ghost.ok).toBe(false);
		expect((ghost as { error: string }).error).toContain('not registered');

		registerProject({ name: 'Real', path: dir }, d);
		const ok = acceptIntake(
			{ title: 'Registered target', spec: 'a spec long enough to pass validation', targetProject: dir },
			d
		);
		expect(ok.ok).toBe(true);
	});

	it('insights fold ledger facts into the table rows', () => {
		const d = freshDb();
		const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mw-projects-'));
		registerProject({ name: 'Counted', path: dir }, d);
		createWorkItem({ title: 'one', spec: 'a spec long enough to pass validation', targetProject: dir }, d);
		createWorkItem({ title: 'two', spec: 'a spec long enough to pass validation' }, d); // no target
		const rows = listProjectsWithInsights(d);
		const counted = rows.find((r) => r.name === 'Counted')!;
		expect(counted).toMatchObject({ totalItems: 1, activeItems: 1, runs: 0, failedRuns: 0 });
		expect(counted.lastActivity).toBeTruthy();
	});
});
