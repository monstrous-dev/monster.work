import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import type { DatabaseSync } from 'node:sqlite';
import { closeDb, db } from '$lib/server/db';
import { getDemoState, seedDemo, setDemoHidden, demoProjectId, demoSeeded } from '$lib/server/seed-demo';
import { listProjects } from '$lib/server/projects';
import { listDirectSessions } from '$lib/server/direct';
import { readBoard } from '$lib/server/inbox';

// The demo project ships with the app: a fresh ledger seeds a real git-inited folder, a
// registered project, three structured backlog items and two named sessions — and the
// Settings → Demo toggle hides it from every surface without deleting anything.

function freshDb(): DatabaseSync {
	closeDb();
	return db();
}

describe('seedDemo — what ships with the app', () => {
	it('seeds once: folder, project, items, sessions, ledger turns', () => {
		const database = freshDb();
		const home = process.env.MONSTER_WORK_HOME as string;
		const result = seedDemo(database, home);
		expect(result.seeded).toBe(true);
		expect(result.projectId).not.toBeNull();

		// the folder is real and git-inited
		const dir = result.path as string;
		expect(fs.existsSync(path.join(dir, 'README.md'))).toBe(true);
		expect(fs.existsSync(path.join(dir, 'counter.js'))).toBe(true);
		expect(fs.existsSync(path.join(dir, 'test.js'))).toBe(true);
		expect(fs.existsSync(path.join(dir, 'package.json'))).toBe(true);
		expect(fs.existsSync(path.join(dir, '.git'))).toBe(true);

		// the registry has it, visible
		const demo = listProjects(database).find((p) => p.name === 'Demo');
		expect(demo?.path.replace(/\\/g, '/')).toBe(dir.replace(/\\/g, '/'));

		// three structured items against it
		const items = database
			.prepare('SELECT title, spec, profile FROM work_items WHERE targetProject = ? AND deletedAt IS NULL')
			.all(dir) as Array<{ title: string; spec: string; profile: string }>;
		expect(items).toHaveLength(3);
		expect(items.every((i) => i.spec.startsWith('## Goal'))).toBe(true);
		expect(items.map((i) => i.profile).sort()).toEqual(['bugfix', 'chore', 'feature']);

		// two named sessions with recorded turns
		const sessions = listDirectSessions(demo!.id, database);
		expect(sessions.map((s) => s.title)).toEqual(['Counter bug walkthrough', 'Getting to know the folder']);

		// idempotent: a second boot changes nothing
		const again = seedDemo(database, home);
		expect(again.seeded).toBe(false);
		expect(again.reason).toBe('already seeded');
		expect(demoProjectId(database)).toBe(result.projectId);
	});

	it('the Demo toggle hides it from the registry and the board without deleting anything', () => {
		const database = freshDb();
		const home = process.env.MONSTER_WORK_HOME as string;
		const result = seedDemo(database, home);
		const before = readBoard({ database }).length;
		expect(before).toBeGreaterThanOrEqual(3);

		expect(setDemoHidden(true, database)).toBe(true);
		// the registry hides it
		expect(listProjects(database).some((p) => p.name === 'Demo')).toBe(false);
		// the board hides its items
		expect(readBoard({ database }).length).toBe(0);
		// the workbench hides its sessions
		expect(listDirectSessions(result.projectId as number, database)).toHaveLength(0);
		// the state reads hidden
		expect(getDemoState(database).visible).toBe(false);

		expect(setDemoHidden(false, database)).toBe(true);
		expect(listProjects(database).some((p) => p.name === 'Demo')).toBe(true);
		expect(readBoard({ database }).length).toBe(before);
		expect(getDemoState(database).visible).toBe(true);
	});

	it('never seeds twice across boots (the settings key is the memory)', () => {
		const database = freshDb();
		const home = process.env.MONSTER_WORK_HOME as string;
		seedDemo(database, home);
		expect(demoSeeded(database)).toBe(true);
		expect(seedDemo(database, home).reason).toBe('already seeded');
	});
});
