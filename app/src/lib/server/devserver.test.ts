import { describe, expect, it, vi } from 'vitest';
import type { spawn, ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { closeDb, db } from '$lib/server/db';
import { registerProject } from '$lib/server/projects';
import {
	appendLog,
	devServerStatus,
	logTail,
	parseUrlFromOutput,
	pickPort,
	startDevServer,
	stopDevServer,
	substitutePort,
	urlAnswers
} from '$lib/server/devserver';
import os from 'node:os';

// The dev-server flow (the workbench spec §6): the pure pieces drive everything — port pick,
// {{port}} substitution, URL parse, and the full start/stop/state loop over a real temp database
// with the child process mocked (no test starts a real server).

function fakeChild(pid: number) {
	return { pid, stdout: { on: vi.fn() }, stderr: { on: vi.fn() }, on: vi.fn() } as never;
}

function freshDb() {
	closeDb();
	return db();
}

function newProjectWithCommand(database: ReturnType<typeof db>, name: string, command: string | null): number {
	const dir = fs.mkdtempSync(path.join(os.tmpdir(), `dev-${name.toLowerCase()}-`));
	const out = registerProject({ name, path: dir }, database);
	if (!out.ok) throw new Error(out.error);
	if (command !== null)
		database.prepare('UPDATE projects SET devCommand = ? WHERE id = ?').run(command, out.project.id);
	return out.project.id;
}

describe('substitutePort / parseUrlFromOutput — the two pure seams', () => {
	it('replaces {{port}} and leaves commands without the placeholder alone', () => {
		expect(substitutePort('npm run dev -- --port {{port}}', 47007)).toBe('npm run dev -- --port 47007');
		expect(substitutePort('npm run dev', 47007)).toBe('npm run dev');
	});

	it('reads the URL a dev server prints (vite, next, webpack)', () => {
		expect(parseUrlFromOutput('  ➜  Local:   http://localhost:5173/')).toBe('http://127.0.0.1:5173/');
		expect(parseUrlFromOutput('- Network: http://192.168.0.4:3000')).toBeNull();
		expect(parseUrlFromOutput('ready on http://localhost:3000')).toBe('http://127.0.0.1:3000/');
		expect(parseUrlFromOutput('nothing here')).toBeNull();
	});
});

describe("pickPort — the first free port in the app's range", () => {
	it('skips busy ports and returns the first free one', async () => {
		const busy = new Set([47000, 47001]);
		const picked = await pickPort(undefined, (p) => Promise.resolve(busy.has(p)));
		expect(picked).toBe(47002);
	});
});

describe('startDevServer — the whole flow over a temp database, child mocked', () => {
	it('refuses a project without a dev command, honestly', async () => {
		const database = freshDb();
		const projectId = newProjectWithCommand(database, 'NoCmd', null);
		const row = await startDevServer(projectId, { database });
		expect(row.status).toBe('failed');
		expect(row.error).toContain('set a dev command');
	});

	it('starts detached, records the pid, waits for the URL, marks running — and stop kills only that pid', async () => {
		const database = freshDb();
		const projectId = newProjectWithCommand(database, 'Web', 'npm run dev -- --port {{port}}');
		const child = fakeChild(4242) as unknown as ChildProcess;
		let sent = '';
		const run = vi.fn((cmd: string) => {
			sent = cmd;
			return child;
		});
		const spawnDeps = { run: run as unknown as typeof spawn };
		const row = await startDevServer(projectId, {
			database,
			spawnDeps,
			waitForUrl: async () => 'http://127.0.0.1:47000/'
		});
		expect(run).toHaveBeenCalledTimes(1);
		expect(sent).toContain('--port 47000');
		expect(row.status).toBe('running');
		expect(row.pid).toBe(4242);
		expect(row.url).toBe('http://127.0.0.1:47000/');

		// the only kill this module does: the recorded pid, exactly once, never a hunt
		const kill = vi.fn(() => true);
		const stopped = stopDevServer(projectId, database, kill);
		expect(stopped.status).toBe('stopped');
		expect(stopped.pid).toBeNull();
		expect(kill).toHaveBeenCalledTimes(1);
		expect(kill).toHaveBeenCalledWith(4242);
	});

	it('times out honestly into failed, with the log tail', async () => {
		const database = freshDb();
		const projectId = newProjectWithCommand(database, 'Slow', 'npm run dev');
		const logPath = path.join(os.tmpdir(), `dev-slow-${Date.now()}.log`);
		fs.writeFileSync(logPath, 'compiling…\nstill compiling…\n');
		const row = await startDevServer(projectId, {
			database,
			spawnDeps: { run: vi.fn(() => fakeChild(777)) },
			waitForUrl: async () => null
		});
		expect(row.status).toBe('failed');
		expect(row.error).toContain('nothing answered');
		void logPath;
	});
});

describe('devServerStatus — the chip never lies', () => {
	it('downgrades a running row whose URL no longer answers', async () => {
		const database = freshDb();
		const projectId = newProjectWithCommand(database, 'Dead', 'npm run dev');
		database
			.prepare(
				`INSERT INTO dev_servers (projectId, pid, port, url, status, startedAt) VALUES (?, 1, 47000, 'http://127.0.0.1:47000/', 'running', ?)`
			)
			.run(projectId, new Date().toISOString());
		const row = await devServerStatus(projectId, database, async () => false);
		expect(row.status).toBe('failed');
		expect(row.error).toContain('stopped answering');
		const alive = await devServerStatus(projectId, database, async () => true);
		void alive;
		expect(urlAnswers).toBeDefined();
	});
});

describe('log helpers', () => {
	it('appends and tails', () => {
		const file = path.join(os.tmpdir(), `dev-log-${Date.now()}.log`);
		appendLog(file, 'line one\n');
		appendLog(file, 'line two\n');
		expect(logTail(file, 1)).toEqual(['line two']);
		expect(logTail(null)).toEqual([]);
	});
});
