import { afterEach, describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { freshDb } from '$lib/server/testing';
import { registerProject } from '$lib/server/projects';
import { setToolEnabled } from '$lib/server/tools';
import { listNotifications, markNotificationsRead, notify } from '$lib/server/notifications';
import {
	activeSfeJobs,
	enqueueSfeScan,
	getSfeJob,
	resetSfeJobsForTests,
	sfeCliScript,
	sweepStaleSfeMaps,
	waitForSfeJob
} from '$lib/server/sfe-jobs';
import { sfeMapPath } from '$lib/sfe/scan.mjs';

// A tiny project the SFE CLI can map (same fixture shape as sfe.test.ts).
function fixtureProject(prefix = 'mw-sfe-jobs-'): string {
	const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
	const write = (rel: string, content: string) => {
		const file = path.join(dir, ...rel.split('/'));
		fs.mkdirSync(path.dirname(file), { recursive: true });
		fs.writeFileSync(file, content, 'utf8');
	};
	write('package.json', JSON.stringify({ name: 'sfe-jobs-fixture', type: 'module' }));
	write('src/routes/+page.svelte', '<h1>Home</h1>\n');
	write(
		'src/routes/inbox/+page.svelte',
		"<script>\nimport type { WorkItem } from '$lib/types';\nimport { acceptIntake } from '$lib/server/intake';\nconst items: WorkItem[] = [];\n</script>\n<h1>Inbox</h1>\n"
	);
	write(
		'src/lib/server/db.ts',
		"const SQL = 'CREATE TABLE work_items (id INTEGER PRIMARY KEY, title TEXT);';\nexport const sql = SQL;\n"
	);
	write('src/lib/types.ts', 'export interface WorkItem { id: number; title: string }\n');
	write(
		'src/lib/server/intake.ts',
		"import type { WorkItem } from '../types';\nexport function acceptIntake(title: string): WorkItem {\n\treturn { id: 1, title };\n}\n"
	);
	return dir;
}

function register(d: import('node:sqlite').DatabaseSync, dir: string): { id: number; name: string; path: string } {
	const r = registerProject({ name: `SFE ${path.basename(dir)}`, path: dir }, d);
	if (!r.ok) throw new Error(r.error);
	return r.project;
}

afterEach(() => {
	resetSfeJobsForTests();
});

describe('notifications store', () => {
	it('records unread notifications, marks one read and mark-all-read', () => {
		const d = freshDb();
		expect(listNotifications(d)).toEqual({ notifications: [], unread: 0 });

		const a = notify(
			{
				kind: 'sfe-scan',
				title: 'SFE map updated — Demo',
				body: '3 surfaces · 2 core features · 1 entity',
				projectPath: '/x'
			},
			d
		);
		expect(a).toMatchObject({ kind: 'sfe-scan', read: false, projectPath: '/x' });
		expect(listNotifications(d).unread).toBe(1);

		const b = notify({ kind: 'sfe-scan-failed', title: 'SFE scan failed — Demo', body: 'boom' }, d);
		expect(listNotifications(d).notifications.map((n) => n.id)).toEqual([b.id, a.id]);

		const one = markNotificationsRead({ id: a.id }, d);
		expect(one.unread).toBe(1);
		expect(one.notifications.find((n) => n.id === a.id)?.read).toBe(true);

		const all = markNotificationsRead({ all: true }, d);
		expect(all.unread).toBe(0);
		expect(all.notifications.every((n) => n.read)).toBe(true);
	});
});

describe('background SFE jobs', () => {
	it('resolves the CLI script and scans a project via a background child process', async () => {
		expect(fs.existsSync(sfeCliScript())).toBe(true);
		const d = freshDb();
		const dir = fixtureProject();
		const project = register(d, dir);

		const queued = enqueueSfeScan({ projectId: project.id, projectName: project.name, projectPath: dir }, 'manual', {
			database: d
		});
		expect(queued.status === 'queued' || queued.status === 'running').toBe(true);
		expect(queued.projectId).toBe(project.id);
		// A second request while the job is active coalesces onto the same job.
		const again = enqueueSfeScan({ projectId: project.id, projectName: project.name, projectPath: dir }, 'manual', {
			database: d
		});
		expect(again.id).toBe(queued.id);

		const done = await waitForSfeJob(dir, 15_000);
		expect(done?.status).toBe('done');
		expect(done?.error).toBeNull();
		expect(typeof done?.durationMs).toBe('number');
		expect(fs.existsSync(sfeMapPath(dir))).toBe(true);

		const tray = listNotifications(d);
		expect(tray.unread).toBe(1);
		expect(tray.notifications[0]).toMatchObject({
			kind: 'sfe-scan',
			title: `SFE map updated — ${project.name}`,
			projectPath: path.resolve(dir),
			read: false
		});
		expect(tray.notifications[0].body).toMatch(/surfaces · \d+ core features · \d+ entities/);
		expect(getSfeJob(dir)?.status).toBe('done');
	});

	it('quiet refreshes stay silent unless the map changed; an explicit manual scan always notifies', async () => {
		const d = freshDb();
		const dir = fixtureProject();
		const project = register(d, dir);
		resetSfeJobsForTests();

		enqueueSfeScan({ projectId: project.id, projectName: project.name, projectPath: dir }, 'manual', { database: d });
		await waitForSfeJob(dir, 15_000);
		expect(listNotifications(d).notifications).toHaveLength(1);

		// Same files: a quiet stale-refresh changes nothing → no new notification.
		enqueueSfeScan({ projectId: project.id, projectName: project.name, projectPath: dir }, 'stale-refresh', {
			database: d
		});
		const quiet = await waitForSfeJob(dir, 15_000);
		expect(quiet?.reason).toBe('stale-refresh');
		expect(quiet?.status).toBe('done');
		expect(listNotifications(d).notifications).toHaveLength(1);

		// A new route appears: the quiet refresh now changed the map → notified.
		fs.mkdirSync(path.join(dir, 'src', 'routes', 'reports'), { recursive: true });
		fs.writeFileSync(path.join(dir, 'src', 'routes', 'reports', '+page.svelte'), '<h1>Reports</h1>\n', 'utf8');
		enqueueSfeScan({ projectId: project.id, projectName: project.name, projectPath: dir }, 'stale-refresh', {
			database: d
		});
		await waitForSfeJob(dir, 15_000);
		expect(listNotifications(d).notifications).toHaveLength(2);
	});

	it('a failed scan reports a failed job and a failure notification', async () => {
		const d = freshDb();
		const missing = path.join(os.tmpdir(), `mw-sfe-missing-${Date.now()}-${Math.random().toString(36).slice(2)}`);
		resetSfeJobsForTests();
		enqueueSfeScan({ projectName: 'Ghost', projectPath: missing }, 'manual', { database: d });
		const failed = await waitForSfeJob(missing, 15_000);
		expect(failed?.status).toBe('failed');
		expect(failed?.error).toBeTruthy();
		const tray = listNotifications(d);
		expect(tray.notifications[0]).toMatchObject({ kind: 'sfe-scan-failed', title: 'SFE scan failed — Ghost' });
	});

	it('the active-jobs list exposes queued/running work and empties when done', async () => {
		const d = freshDb();
		const dir = fixtureProject();
		const project = register(d, dir);
		resetSfeJobsForTests();
		const job = enqueueSfeScan({ projectId: project.id, projectName: project.name, projectPath: dir }, 'manual', {
			database: d
		});
		expect(activeSfeJobs().map((j) => j.id)).toContain(job.id);
		await waitForSfeJob(dir, 15_000);
		expect(activeSfeJobs()).toHaveLength(0);
	});

	it('sweep scans projects with missing/stale maps only when the SFE tool is on', async () => {
		const d = freshDb();
		const dir = fixtureProject();
		register(d, dir);
		resetSfeJobsForTests();

		expect(sweepStaleSfeMaps(d)).toBe(0); // tool off
		setToolEnabled('sfe', true, d);
		expect(sweepStaleSfeMaps(d)).toBe(1);
		const done = await waitForSfeJob(dir, 15_000);
		expect(done?.status).toBe('done');
		expect(done?.reason).toBe('auto');
		expect(fs.existsSync(sfeMapPath(dir))).toBe(true);
		// Fresh map → the next sweep queues nothing.
		expect(sweepStaleSfeMaps(d)).toBe(0);
	});
});
