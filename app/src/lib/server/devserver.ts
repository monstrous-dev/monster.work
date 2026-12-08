import { spawn, spawnSync, type ChildProcess } from 'node:child_process';
import net from 'node:net';
import fs from 'node:fs';
import path from 'node:path';
import type { DatabaseSync } from 'node:sqlite';
import { db } from '$lib/server/db';
import type { SQLOutputValue } from 'node:sqlite';
import { env } from '$lib/server/env';

// ——— Dev servers (the workbench spec §6): one previewable dev server per project ———
// The preview chip runs the project's configured dev command detached, records its pid (the ONLY
// thing that may ever stop it — the house rule), parses the URL it prints, waits for it to
// answer, and reports honest state until stopped. Lifetime: runs until stopped — it survives
// page closes, mode switches and app restarts (the row persists; stop always works by pid).

type Row = Record<string, SQLOutputValue>;

const num = (v: SQLOutputValue | undefined): number => Number(v);
const str = (v: SQLOutputValue | undefined): string => String(v ?? '');

export const DEVSERVER_START_TIMEOUT_MS = 60_000;
export const DEVSERVER_PORT_RANGE: Readonly<{ from: number; to: number }> = { from: 47000, to: 47099 };
export const DEVSERVER_LOG_TAIL = 20;

export interface DevServerRow {
	id: number;
	projectId: number;
	pid: number | null;
	port: number | null;
	url: string | null;
	status: 'stopped' | 'starting' | 'running' | 'failed';
	logPath: string | null;
	startedAt: string | null;
	error: string | null;
}

function toRow(r: Row): DevServerRow {
	return {
		id: num(r.id),
		projectId: num(r.projectId),
		pid: r.pid === null ? null : num(r.pid),
		port: r.port === null ? null : num(r.port),
		url: r.url === null ? null : str(r.url),
		status: str(r.status) as DevServerRow['status'],
		logPath: r.logPath === null ? null : str(r.logPath),
		startedAt: r.startedAt === null ? null : str(r.startedAt),
		error: r.error === null ? null : str(r.error)
	};
}

function getRow(projectId: number, database: DatabaseSync): DevServerRow | null {
	const r = database.prepare('SELECT * FROM dev_servers WHERE projectId = ?').get(projectId) as Row | undefined;
	return r ? toRow(r) : null;
}

function setRow(
	projectId: number,
	patch: Partial<Omit<DevServerRow, 'id' | 'projectId'>>,
	database: DatabaseSync
): DevServerRow {
	const current = getRow(projectId, database);
	if (!current) {
		database.prepare('INSERT INTO dev_servers (projectId, status) VALUES (?, ?)').run(projectId, 'stopped');
	}
	const merged = { ...(current ?? emptyRow(projectId)), ...patch };
	database
		.prepare(
			`UPDATE dev_servers SET pid = ?, port = ?, url = ?, status = ?, logPath = ?, startedAt = ?, error = ?
		 WHERE projectId = ?`
		)
		.run(merged.pid, merged.port, merged.url, merged.status, merged.logPath, merged.startedAt, merged.error, projectId);
	return getRow(projectId, database) as DevServerRow;
}

function emptyRow(projectId: number): DevServerRow {
	return {
		id: 0,
		projectId,
		pid: null,
		port: null,
		url: null,
		status: 'stopped',
		logPath: null,
		startedAt: null,
		error: null
	};
}

export function getDevServerRow(projectId: number, database: DatabaseSync = db()): DevServerRow | null {
	return getRow(projectId, database);
}

// ——— the pure parts, so tests drive everything without spawning ———

/** True when something already answers TCP on the port. */
export function portInUse(port: number, timeoutMs = 250): Promise<boolean> {
	return new Promise((resolve) => {
		const socket = net.connect({ port, host: '127.0.0.1' });
		const done = (result: boolean) => {
			socket.destroy();
			resolve(result);
		};
		socket.setTimeout(timeoutMs, () => done(false));
		socket.once('connect', () => done(true));
		socket.once('error', () => done(false));
	});
}

/** The first free port in the dev-server range. Never throws; null when the range is exhausted. */
export async function pickPort(
	ports = DEVSERVER_PORT_RANGE,
	probe: (p: number) => Promise<boolean> = portInUse
): Promise<number | null> {
	for (let p = ports.from; p <= ports.to; p++) {
		if (!(await probe(p))) return p;
	}
	return null;
}

/** `npm run dev -- --port {{port}}` + port 47007 → `npm run dev -- --port 47007`. No placeholder, command as-is. */
export function substitutePort(command: string, port: number | null): string {
	return command.replaceAll('{{port}}', String(port ?? ''));
}

/** The URL a dev server printed, from its accumulated output. Vite/Next/webpack all name one. */
export function parseUrlFromOutput(output: string): string | null {
	const m = /https?:\/\/(?:localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\]):(\d+)(?:[^\s]*)/.exec(output);
	return m ? `http://127.0.0.1:${m[1]}/` : null;
}

/** One line of a dev server's output, split for the log and the URL parser. Never throws. */
export function appendLog(logPath: string, chunk: string): void {
	try {
		fs.mkdirSync(path.dirname(logPath), { recursive: true });
		fs.appendFileSync(logPath, chunk);
	} catch {
		/* a log that cannot be written is not worth stopping for */
	}
}

export function logTail(logPath: string | null, lines = DEVSERVER_LOG_TAIL): string[] {
	if (!logPath) return [];
	try {
		return fs.readFileSync(logPath, 'utf8').split(/\r?\n/).filter(Boolean).slice(-lines);
	} catch {
		return [];
	}
}

/** Kill only the process this module recorded — never a hunt, never by image name. */
export function killRecorded(pid: number | null): boolean {
	if (!pid) return false;
	try {
		if (process.platform === 'win32') {
			const r = spawnSync('taskkill', ['/PID', String(pid), '/T', '/F'], { windowsHide: true });
			return r.status === 0;
		}
		process.kill(pid, 'SIGTERM');
		return true;
	} catch {
		return false;
	}
}

/** The real spawn, isolated for tests: detached, hidden, output piped for the URL parser. */
function spawnDetached(command: string, cwd: string, deps: SpawnDeps = {}): ChildProcess | null {
	// The command runs through the shell everywhere: cmd.exe is required for .cmd shims on
	// Windows, and npm/pnpm wrappers are shell scripts on POSIX. One word per token is wrong for
	// quoted args, so the whole line is handed to the shell untouched.
	try {
		return (deps.run ?? spawn)(command, { cwd, shell: true, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
	} catch {
		return null;
	}
}

// ——— the flow ———

export interface SpawnDeps {
	run?: typeof spawn;
}

export interface DevServerDeps {
	database?: DatabaseSync;
	spawnDeps?: SpawnDeps;
	/** Overrides the 60 s start wait (tests inject a fake clock/sleeper). */
	waitForUrl?: (read: () => string | null) => Promise<string | null>;
}

async function defaultWaitForUrl(read: () => string | null): Promise<string | null> {
	const deadline = Date.now() + DEVSERVER_START_TIMEOUT_MS;
	while (Date.now() < deadline) {
		const url = read();
		if (url) return url;
		await new Promise((r) => setTimeout(r, 500));
	}
	return read();
}

/** Is the URL actually answering? A port being bound is not the same as the app being up. */
export async function urlAnswers(url: string, timeoutMs = 2000): Promise<boolean> {
	try {
		const res = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
		return res.status < 500;
	} catch {
		return false;
	}
}

/**
 * Start the project's dev server. Everything lands in the row — the chip reads state from there,
 * never from memory, so an app restart cannot orphan the truth.
 */
export async function startDevServer(projectId: number, deps: DevServerDeps = {}): Promise<DevServerRow> {
	const database = deps.database ?? db();
	const project = database.prepare('SELECT path, devCommand FROM projects WHERE id = ?').get(projectId) as
		{ path: string; devCommand: string | null } | undefined;
	if (!project) {
		return setRow(projectId, { status: 'failed', error: 'no such project' }, database);
	}
	if (!project.devCommand?.trim()) {
		return setRow(projectId, { status: 'failed', error: 'set a dev command on /projects first' }, database);
	}
	const current = getRow(projectId, database);
	if (current && (current.status === 'running' || current.status === 'starting')) {
		return current;
	}

	const port = await pickPort();
	const command = substitutePort(project.devCommand, port);
	const logPath = path.join(env.home, 'devserver', `${projectId}.log`);
	try {
		fs.mkdirSync(path.dirname(logPath), { recursive: true });
		fs.writeFileSync(logPath, '');
	} catch {
		/* the row still records the attempt; the error will say so */
	}

	setRow(
		projectId,
		{ status: 'starting', port, url: null, pid: null, logPath, startedAt: new Date().toISOString(), error: null },
		database
	);
	const child = spawnDetached(command, project.path, deps.spawnDeps);
	if (!child || child.pid === undefined) {
		return setRow(projectId, { status: 'failed', error: 'the command could not be started' }, database);
	}
	setRow(projectId, { pid: child.pid }, database);
	appendLog(logPath, `[monster.work] dev server starting: ${command}\n`);

	child.stdout?.on('data', (c: Buffer) => appendLog(logPath, c.toString()));
	child.stderr?.on('data', (c: Buffer) => appendLog(logPath, c.toString()));
	child.on('close', (code) => {
		// An exit while the row still says starting/running is a crash: record it honestly.
		const row = getRow(projectId, database);
		if (row && (row.status === 'running' || row.status === 'starting')) {
			setRow(
				projectId,
				{ status: 'failed', error: `the dev server exited (code ${code ?? '?'}) — see the log` },
				database
			);
		}
	});

	const url = (deps.waitForUrl ?? defaultWaitForUrl)(() => parseUrlFromOutput(logTail(logPath, 200).join('\n')));
	const found = await url;
	if (!found) {
		return setRow(
			projectId,
			{
				status: 'failed',
				error: `nothing answered within ${Math.round(DEVSERVER_START_TIMEOUT_MS / 1000)} s — see the log tail`
			},
			database
		);
	}
	if (!(await urlAnswers(found))) {
		// The URL printed but nothing answers yet — some servers bind late. The chip's liveness
		// probe re-checks on every poll and downgrades the state if it never comes up.
	}
	appendLog(logPath, `[monster.work] dev server up at ${found}\n`);
	return setRow(projectId, { status: 'running', url: found }, database);
}

/** Stop the recorded pid — the only kill this module ever does. Returns the updated row. */
export function stopDevServer(
	projectId: number,
	database: DatabaseSync = db(),
	kill: (pid: number | null) => boolean = killRecorded
): DevServerRow {
	const row = getRow(projectId, database);
	kill(row?.pid ?? null);
	return setRow(projectId, { status: 'stopped', pid: null, url: null }, database);
}

/** The honest state for the chip: a recorded pid whose process is gone is `stopped`, not `running`. */
export async function devServerStatus(
	projectId: number,
	database: DatabaseSync = db(),
	live: (url: string) => Promise<boolean> = urlAnswers
): Promise<DevServerRow & { logTail: string[] }> {
	const row = getRow(projectId, database) ?? emptyRow(projectId);
	if (row.status === 'running' && row.url) {
		const up = await live(row.url);
		if (!up) {
			// The pid died or the URL stopped answering: mark it so the chip never lies.
			const updated = setRow(
				projectId,
				{ status: 'failed', error: 'the dev server stopped answering — see the log' },
				database
			);
			return { ...updated, logTail: logTail(updated.logPath) };
		}
	}
	return { ...row, logTail: logTail(row.logPath) };
}
