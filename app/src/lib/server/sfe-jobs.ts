import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';
import { db } from '$lib/server/db';
import { listProjects } from '$lib/server/projects';
import { isSfeToolEnabled } from '$lib/server/tools';
import { notify } from '$lib/server/notifications';
import { SFE_FRESH_MS, assignSfeForProject, assignSfeFromMap, readSfeMapSafe, sfeSummary } from '$lib/server/sfe';
import { sfeMapPath } from '$lib/sfe/scan.mjs';
import type { SfeAssignment, SfeJobInfo, SfeMap } from '$lib/types';

// ——— Background SFE scans (2026-12-15) ———
// The SFE CLI runs as a real child process, queued and deduped per project, so automatic scans
// (project registration, tool switch-on, completed runs, the stale-map sweep) never block a
// request or need a click. Every finished job leaves a sidebar notification when something
// changed (or when the person asked for it); quiet no-op refreshes stay silent.

const JOB_TIMEOUT_MS = 30_000;
const MAX_CONCURRENT = 1;
const SWEEP_EVERY_MS = 5 * 60_000;
const SWEEP_RETRY_MS = 60_000;

interface JobRecord extends SfeJobInfo {
	database: DatabaseSync;
	/** The map signature before the scan, to keep quiet refreshes silent. */
	beforeSignature: string | null;
}

const jobs = new Map<string, JobRecord>();
const queue: JobRecord[] = [];
const lastAttemptAt = new Map<string, number>();
let running = 0;
let seq = 0;
let sweepTimer: ReturnType<typeof setInterval> | null = null;

function safeKey(projectPath: string): string {
	return path.resolve(projectPath).replace(/\\/g, '/').toLowerCase();
}

/** The CLI script (app/scripts/sfe.mjs), resolved from the app cwd or relative to this module. */
function findCliScript(): string {
	const here = path.dirname(fileURLToPath(import.meta.url));
	const candidates = [
		path.resolve(process.cwd(), 'scripts', 'sfe.mjs'),
		path.resolve(process.cwd(), 'app', 'scripts', 'sfe.mjs'),
		// works from both src/lib/server (dev/tests) and build/server/chunks (adapter-node):
		// three levels up is the app folder either way.
		path.resolve(here, '../../../scripts/sfe.mjs'),
		path.resolve(here, '../../../app/scripts/sfe.mjs')
	];
	return candidates.find((c) => fs.existsSync(c)) ?? candidates[0];
}

function snapshot(job: JobRecord): SfeJobInfo {
	return {
		id: job.id,
		projectId: job.projectId,
		projectName: job.projectName,
		projectPath: job.projectPath,
		reason: job.reason,
		status: job.status,
		queuedAt: job.queuedAt,
		startedAt: job.startedAt,
		finishedAt: job.finishedAt,
		durationMs: job.durationMs,
		error: job.error
	};
}

function signatureOf(projectPath: string): string | null {
	const map = readSfeMapSafe(projectPath);
	if (!map) return null;
	return createHash('sha1')
		.update(JSON.stringify({ nodes: map.nodes, links: map.links }))
		.digest('hex');
}

/** The CLI script's path — exported for tests/diagnostics. */
export function sfeCliScript(): string {
	return findCliScript();
}

/**
 * Queue a background scan for one project. A project already queued or running is coalesced (the
 * existing job is returned). Returns the job snapshot immediately — never waits for the scan.
 */
export function enqueueSfeScan(
	input: { projectId?: number | null; projectName?: string; projectPath: string },
	reason: string,
	opts: { database?: DatabaseSync; force?: boolean } = {}
): SfeJobInfo {
	const abs = path.resolve(input.projectPath);
	const key = safeKey(abs);
	const existing = jobs.get(key);
	if (existing && (existing.status === 'queued' || existing.status === 'running')) {
		return snapshot(existing);
	}
	const now = new Date().toISOString();
	const job: JobRecord = {
		id: `sfe-${Date.now().toString(36)}-${++seq}`,
		projectId: input.projectId ?? null,
		projectName: input.projectName || path.basename(abs),
		projectPath: abs,
		reason,
		status: 'queued',
		queuedAt: now,
		startedAt: null,
		finishedAt: null,
		durationMs: null,
		error: null,
		database: opts.database ?? db(),
		beforeSignature: signatureOf(abs)
	};
	jobs.set(key, job);
	// Keep the in-memory ledger bounded: drop the oldest finished records beyond 100.
	if (jobs.size > 100) {
		for (const [k, j] of jobs) {
			if (j.status === 'done' || j.status === 'failed') {
				jobs.delete(k);
				if (jobs.size <= 100) break;
			}
		}
	}
	queue.push(job);
	setImmediate(drainQueue);
	return snapshot(job);
}

function drainQueue(): void {
	if (running >= MAX_CONCURRENT) return;
	const job = queue.shift();
	if (!job) return;
	running++;
	job.status = 'running';
	job.startedAt = new Date().toISOString();
	void runJob(job).finally(() => {
		running--;
		setImmediate(drainQueue);
	});
}

function runJob(job: JobRecord): Promise<void> {
	return new Promise<void>((resolve) => {
		const script = findCliScript();
		const finish = (status: 'done' | 'failed', error: string | null, stderr: string) => {
			const finished = new Date();
			job.finishedAt = finished.toISOString();
			job.status = status;
			job.error = error;
			job.durationMs = Math.max(0, finished.getTime() - Date.parse(job.startedAt ?? job.queuedAt));
			const quiet = job.reason === 'auto' || job.reason === 'stale-refresh';
			try {
				if (status === 'done') {
					const summary = sfeSummary(job.projectPath);
					const after = signatureOf(job.projectPath);
					const changed = job.beforeSignature !== after;
					if (!quiet || changed) {
						notify(
							{
								kind: 'sfe-scan',
								title: `SFE map updated — ${job.projectName}`,
								body: `${summary.surfaces} surfaces · ${summary.features} core features · ${summary.entities} entities in ${job.durationMs} ms`,
								projectPath: job.projectPath
							},
							job.database
						);
					}
				} else if (!quiet) {
					const detail = error ?? stderr.trim().split(/\r?\n/).pop() ?? 'scan failed';
					notify(
						{
							kind: 'sfe-scan-failed',
							title: `SFE scan failed — ${job.projectName}`,
							body: detail.slice(0, 400),
							projectPath: job.projectPath
						},
						job.database
					);
				}
			} catch (e) {
				console.warn('[monster.work] SFE notification failed:', e instanceof Error ? e.message : e);
			}
			resolve();
		};

		if (!fs.existsSync(script)) {
			finish('failed', `SFE CLI script not found: ${script}`, '');
			return;
		}
		let child;
		try {
			child = spawn(process.execPath, [script, job.projectPath], {
				cwd: path.dirname(script),
				windowsHide: true,
				stdio: ['ignore', 'pipe', 'pipe']
			});
		} catch (e) {
			finish('failed', e instanceof Error ? e.message : String(e), '');
			return;
		}
		let stdout = '';
		let stderr = '';
		let timedOut = false;
		let settled = false;
		const timer = setTimeout(() => {
			timedOut = true;
			// Only the child process this job spawned is ever signalled.
			try {
				child.kill();
			} catch {
				/* already gone */
			}
		}, JOB_TIMEOUT_MS);
		timer.unref?.();
		child.stdout?.on('data', (d: Buffer) => {
			if (stdout.length < 4000) stdout += d.toString();
		});
		child.stderr?.on('data', (d: Buffer) => {
			if (stderr.length < 4000) stderr += d.toString();
		});
		child.on('error', (e) => {
			if (settled) return;
			settled = true;
			clearTimeout(timer);
			finish('failed', e.message, stderr);
		});
		child.on('close', (code) => {
			if (settled) return;
			settled = true;
			clearTimeout(timer);
			if (timedOut) finish('failed', `SFE scan timed out after ${Math.round(JOB_TIMEOUT_MS / 1000)} s`, stderr);
			else if (code === 0 && fs.existsSync(sfeMapPath(job.projectPath))) finish('done', null, stderr);
			else {
				const reason = stderr.trim().split(/\r?\n/).pop() || stdout.trim().split(/\r?\n/).pop();
				finish('failed', reason || `SFE CLI exited with code ${code}`, stderr);
			}
		});
	});
}

/** The current/last job for a project (used by GET /api/projects/:id/sfe to poll a scan). */
export function getSfeJob(projectPath: string): SfeJobInfo | null {
	const job = jobs.get(safeKey(projectPath));
	return job ? snapshot(job) : null;
}

/** Every job queued or running right now. */
export function activeSfeJobs(): SfeJobInfo[] {
	return [...jobs.values()]
		.filter((j) => j.status === 'queued' || j.status === 'running')
		.map(snapshot)
		.sort((a, b) => a.queuedAt.localeCompare(b.queuedAt));
}

/** Wait until a project's current job finishes (tests/tools; bounded). Null when none appears. */
export async function waitForSfeJob(projectPath: string, timeoutMs = 15_000): Promise<SfeJobInfo | null> {
	const key = safeKey(projectPath);
	const deadline = Date.now() + timeoutMs;
	while (Date.now() < deadline) {
		const job = jobs.get(key);
		if (job && (job.status === 'done' || job.status === 'failed')) return snapshot(job);
		await new Promise((r) => setTimeout(r, 20));
	}
	const job = jobs.get(key);
	return job ? snapshot(job) : null;
}

/**
 * Assign a work item's SFE without blocking on a stale map: a fresh map assigns immediately, a
 * stale map still assigns from its last snapshot while a background refresh is queued, and only
 * a project with no map at all scans synchronously (the "always assign" guarantee).
 */
export function assignSfeInBackground(
	projectPath: string,
	input: { title?: string | null; spec?: string | null },
	opts: { database?: DatabaseSync } = {}
): { assignment: SfeAssignment; map: SfeMap; scanned: boolean; durationMs: number } {
	const existing = readSfeMapSafe(projectPath);
	if (existing) {
		const age = Date.now() - (Date.parse(existing.generatedAt) || 0);
		if (age > SFE_FRESH_MS) {
			try {
				enqueueSfeScan({ projectPath }, 'stale-refresh', { database: opts.database });
			} catch {
				/* a refresh is best-effort */
			}
		}
		return { assignment: assignSfeFromMap(existing, input), map: existing, scanned: false, durationMs: 0 };
	}
	return assignSfeForProject(projectPath, input);
}

/**
 * One sweep pass: when the SFE tool is on, queue scans for projects whose map is missing or older
 * than the freshness window. A quiet background refresh (no notification unless the map changed).
 */
export function sweepStaleSfeMaps(database: DatabaseSync = db(), now: number = Date.now()): number {
	if (!isSfeToolEnabled(database)) return 0;
	let queued = 0;
	for (const p of listProjects(database)) {
		const summary = sfeSummary(p.path, now);
		if (summary.exists && !summary.stale) continue;
		const key = safeKey(p.path);
		const last = lastAttemptAt.get(key) ?? 0;
		if (now - last < SWEEP_RETRY_MS) continue;
		const active = jobs.get(key);
		if (active && (active.status === 'queued' || active.status === 'running')) continue;
		lastAttemptAt.set(key, now);
		enqueueSfeScan({ projectId: p.id, projectName: p.name, projectPath: p.path }, 'auto', { database });
		queued++;
	}
	return queued;
}

/** Arm the periodic stale-map sweep (booted with the server; no-op when already armed). */
export function startSfeSweep(database?: DatabaseSync, intervalMs: number = SWEEP_EVERY_MS): void {
	if (sweepTimer) return;
	const tick = () => {
		try {
			sweepStaleSfeMaps(database ?? db());
		} catch (e) {
			console.warn('[monster.work] SFE sweep failed:', e instanceof Error ? e.message : e);
		}
	};
	tick();
	sweepTimer = setInterval(tick, intervalMs);
	sweepTimer.unref();
}

export function stopSfeSweep(): void {
	if (sweepTimer) clearInterval(sweepTimer);
	sweepTimer = null;
}

/** Test seam: forget every in-memory job record and attempt counter. */
export function resetSfeJobsForTests(): void {
	jobs.clear();
	queue.length = 0;
	lastAttemptAt.clear();
}
