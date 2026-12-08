import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import type { DatabaseSync } from 'node:sqlite';
import { db } from '$lib/server/db';
import { env } from '$lib/server/env';
import { appendProjectEvent, insertDirectSession } from '$lib/server/direct';
import { registerProject } from '$lib/server/projects';
import { composeSpecFields } from '$lib/spec-fields';
import { createWorkItem } from '$lib/server/workitems';

// ——— The demo project (2026-12-08): something that ships with the app ———
// A fresh ledger boots with a working Demo: a real git-inited folder under the app's home, a
// registered project pointing at it, a few structured backlog items, and two named direct
// sessions whose turns are recorded in the project ledger — so every surface (board, backlog,
// registry, workbench) has something true to look at and work against from the first minute.
// Idempotent via the settings table; hidden by the Settings → Demo toggle, never deleted.

export const DEMO_NAME = 'Demo';
const SEEDED_KEY = 'demo_seeded';
const PROJECT_ID_KEY = 'demo_project_id';

export interface DemoSeedResult {
	seeded: boolean;
	projectId?: number | null;
	path?: string | null;
	/** Why nothing happened — already seeded, the seam, or the folder could not be made. */
	reason?: string;
}

function getSetting(key: string, database: DatabaseSync): string | null {
	const r = database.prepare('SELECT value FROM settings WHERE key = ?').get(key) as
		| { value: string }
		| undefined;
	return r ? r.value : null;
}

function setSetting(key: string, value: string, database: DatabaseSync): void {
	database
		.prepare(
			`INSERT INTO settings (key, value) VALUES (?, ?)
		 ON CONFLICT(key) DO UPDATE SET value = excluded.value`
		)
		.run(key, value);
}

export function demoSeeded(database: DatabaseSync = db()): boolean {
	return getSetting(SEEDED_KEY, database) !== null;
}

export function demoProjectId(database: DatabaseSync = db()): number | null {
	const v = getSetting(PROJECT_ID_KEY, database);
	return v ? Number(v) : null;
}

/** git init, best-effort: a folder without git still works for edits; git just makes the undo real. */
function gitInit(cwd: string): void {
	try {
		spawnSync('git', ['init'], { cwd, windowsHide: true, timeout: 15_000 });
	} catch {
		/* no git on PATH — the folder still works */
	}
}

/** The demo folder's starter files: small, real, and safe to run. */
function writeStarterFiles(dir: string): void {
	fs.writeFileSync(
		path.join(dir, 'README.md'),
		'# Demo project\n\nThis folder ships with monster.work so every surface has something true to\nwork against. It is a real folder on your machine — edit it, run its script,\nbreak it and fix it. git init has already made the undo real.\n\n## Files\n\n- `notes.md` — a scratchpad the sessions can read and write\n- `counter.js` — a tiny module with one deliberate bug (issue in the backlog)\n- `test.js` — a test script: `npm test` (or `node test.js`) runs it\n'
	);
	fs.writeFileSync(
		path.join(dir, 'notes.md'),
		'# Notes\n\n- The counter is supposed to count UP.\n- The banner should print the app name first.\n'
	);
	fs.writeFileSync(
		path.join(dir, 'counter.js'),
		"let count = 0;\n\nexport function bump() {\n\t// BUG: counts down — the backlog's bugfix item owns this\n\tcount -= 1;\n\treturn count;\n}\n\nexport function current() {\n\treturn count;\n}\n"
	);
	fs.writeFileSync(
		path.join(dir, 'test.js'),
		"import { bump, current } from './counter.js';\n\nbump();\nif (current() !== 1) {\n\tconsole.error(`FAIL: expected 1, got ${current()}`);\n\tprocess.exit(1);\n}\nconsole.log('demo tests pass');\n"
	);
	fs.writeFileSync(
		path.join(dir, 'package.json'),
		'{\n\t"name": "demo",\n\t"private": true,\n\t"type": "module",\n\t"scripts": {\n\t\t"test": "node test.js"\n\t}\n}\n'
	);
}

export function seedDemo(database: DatabaseSync = db(), home: string = env.home): DemoSeedResult {
	if (demoSeeded(database)) {
		return { seeded: false, projectId: demoProjectId(database), reason: 'already seeded' };
	}

	const dir = path.join(home, 'demo');
	try {
		fs.mkdirSync(dir, { recursive: true });
		writeStarterFiles(dir);
		gitInit(dir);
	} catch (e) {
		setSetting(SEEDED_KEY, '1', database);
		return { seeded: false, path: dir, reason: e instanceof Error ? e.message : String(e) };
	}

	const registered = registerProject({ name: DEMO_NAME, path: dir }, database);
	if (!registered.ok) {
		setSetting(SEEDED_KEY, '1', database);
		return { seeded: false, path: dir, reason: registered.error };
	}
	const projectId = registered.project.id;
	setSetting(PROJECT_ID_KEY, String(projectId), database);
	setSetting(SEEDED_KEY, '1', database);

	// Three backlog items in the structured Goal/Requirements/Criteria shape the new-tab form files.
	const items: Array<{
		title: string;
		goal: string;
		requirements: string[];
		criteria: string[];
		profile: 'feature' | 'bugfix' | 'chore';
	}> = [
		{
			title: 'A friendly CLI banner for the demo scripts',
			goal: 'The demo scripts print a small banner before they do anything, so running them never looks like nothing happened.',
			requirements: ['banner.js prints the app name and the command being run', 'counter.js and test.js import and call it first'],
			criteria: ['node test.js prints the banner, then the test result'],
			profile: 'feature'
		},
		{
			title: 'Fix the demo counter counting down',
			goal: 'bump() counts up — one press, one increment, no negatives on the first press.',
			requirements: ['bump() increments count by one', 'test.js passes without changes'],
			criteria: ['npm test prints "demo tests pass"'],
			profile: 'bugfix'
		},
		{
			title: 'A quickstart section in the demo README',
			goal: 'A newcomer can go from clone to passing test in under a minute by following the README alone.',
			requirements: ['README gains a Quickstart section with the exact commands', 'the commands match the real files'],
			criteria: ['following the README end to end ends with "demo tests pass"'],
			profile: 'chore'
		}
	];
	for (const item of items) {
		createWorkItem(
			{
				title: item.title,
				spec: composeSpecFields({ goal: item.goal, requirements: item.requirements.join('\n'), criteria: item.criteria.join('\n') }),
				targetProject: dir,
				profile: item.profile,
				deliveryLevel: 'leave-local'
			},
			database
		);
	}

	// Two named sessions whose turns are recorded in the project ledger — a cold open replays
	// them (the direct workbench's fallback history), so the workbench has something to show.
	const s1 = insertDirectSession(projectId, 'Getting to know the folder', database);
	appendProjectEvent(
		projectId,
		'turn',
		'[user] What is in this folder, and what is it for?\n[assistant] A README, a notes scratchpad, counter.js (a tiny module with one deliberate bug) and test.js, which asserts the counter works. It is a real folder on this machine — I can read, edit and run anything in it. The backlog has three items against it: a banner, the counter bug, and a README quickstart.',
		database
	);
	const s2 = insertDirectSession(projectId, 'Counter bug walkthrough', database);
	appendProjectEvent(
		projectId,
		'turn',
		'[user] Where is the bug the backlog mentions?\n[assistant] counter.js, in bump(): it does `count -= 1` where the spec says count up. The test asserts 1 after one bump and fails today. File the bugfix item from the backlog and the cluster will fix it; or say the word in a direct session and I fix it right here.',
		database
	);
	void s1;
	void s2;

	return { seeded: true, projectId, path: dir };
}

/** The Settings → Demo toggle: hidden = out of every surface, data untouched. */
export function setDemoHidden(hidden: boolean, database: DatabaseSync = db()): boolean {
	const id = demoProjectId(database);
	if (id === null) return false;
	database.prepare('UPDATE projects SET hidden = ? WHERE id = ?').run(hidden ? 1 : 0, id);
	return true;
}

export interface DemoState {
	seeded: boolean;
	/** False when the toggle hid it. */
	visible: boolean;
	projectId: number | null;
	path: string | null;
}

export function getDemoState(database: DatabaseSync = db()): DemoState {
	const id = demoProjectId(database);
	if (id === null) return { seeded: false, visible: false, projectId: null, path: null };
	const row = database.prepare('SELECT path, hidden FROM projects WHERE id = ?').get(id) as
		| { path: string; hidden: number }
		| undefined;
	return {
		seeded: true,
		visible: row ? Number(row.hidden) === 0 : false,
		projectId: id,
		path: row?.path ?? null
	};
}
