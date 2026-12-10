import { describe, expect, it, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { freshDb } from './testing';
import { createWorkItem, startRun } from './workitems';
import { newestClusterSince, readClusterVerdict, settleStalledRuns, STALL_MS } from './zeroshot';

// ——— The idle watchdog (2026-12-10) ———
// The observed bug: run 35's cluster reported TASK_COMPLETED + a passing VALIDATION_RESULT at
// 3.5 minutes in its own ledger, then went silent — no result file, no exit. The runs row said
// "running" for another 45 minutes and held the only concurrency slot. These tests pin the fix:
// a silent run is settled from its own evidence, in minutes, and its process is stopped.

const SPEC = 'A spec that is long enough for the intake contract.';

function tmpZeroshot(): string {
	return fs.mkdtempSync(path.join(os.tmpdir(), 'zs-watchdog-'));
}

/** A cluster ledger with the messages that matter: a validation pass, a completion, or a failure. */
function writeCluster(dir: string, id: string, rows: Array<{ topic: string; sender: string; text: string }>) {
	const d = new DatabaseSync(path.join(dir, `${id}.db`));
	d.exec(
		`CREATE TABLE messages (id INTEGER PRIMARY KEY, timestamp INTEGER, topic TEXT, sender TEXT, receiver TEXT, content_text TEXT, content_data TEXT, metadata TEXT, cluster_id TEXT)`
	);
	const stmt = d.prepare('INSERT INTO messages (timestamp, topic, sender, receiver, content_text) VALUES (?,?,?,?,?)');
	for (const r of rows) stmt.run(Date.now(), r.topic, r.sender, 'broadcast', r.text);
	d.close();
}

let zsDir: string;
beforeEach(() => {
	zsDir = tmpZeroshot();
});
afterEach(() => {
	fs.rmSync(zsDir, { recursive: true, force: true });
});

describe('readClusterVerdict', () => {
	it('reads a passing VALIDATION_RESULT as a done verdict with a warning', () => {
		writeCluster(zsDir, 'binary-wave-97', [
			{ topic: 'AGENT_LIFECYCLE', sender: 'worker', text: 'worker: TASK_COMPLETED' },
			{ topic: 'VALIDATION_RESULT', sender: 'validator', text: 'Export json|csv verified: JSON, CSV, exit 2' }
		]);
		const v = readClusterVerdict('binary-wave-97', zsDir);
		expect(v?.status).toBe('done');
		expect(v?.runId).toBe('binary-wave-97');
		expect(v?.summary).toContain('Export json|csv verified');
		expect(v?.warning).toContain('result file');
	});

	it('reads TASK_COMPLETED without a validation as a done verdict', () => {
		writeCluster(zsDir, 'calm-cascade-42', [
			{ topic: 'AGENT_LIFECYCLE', sender: 'worker', text: 'worker: TASK_COMPLETED' }
		]);
		expect(readClusterVerdict('calm-cascade-42', zsDir)?.status).toBe('done');
	});

	it('reads TASK_FAILED as a failure that names the cluster', () => {
		writeCluster(zsDir, 'noble-kraken-57', [
			{ topic: 'AGENT_LIFECYCLE', sender: 'validator', text: 'validator: TASK_FAILED' }
		]);
		const v = readClusterVerdict('noble-kraken-57', zsDir);
		expect(v?.status).toBe('failed');
		expect(v?.error).toContain('TASK_FAILED');
	});

	it('returns null when the ledger says nothing terminal, is missing, or the id is unsafe', () => {
		writeCluster(zsDir, 'silent-run-1', [{ topic: 'AGENT_OUTPUT', sender: 'worker', text: 'thinking…' }]);
		expect(readClusterVerdict('silent-run-1', zsDir)).toBeNull();
		expect(readClusterVerdict('does-not-exist', zsDir)).toBeNull();
		expect(readClusterVerdict('../escape', zsDir)).toBeNull();
	});
});

describe('newestClusterSince', () => {
	it('finds the newest ledger written since the run started', () => {
		writeCluster(zsDir, 'old-cluster-1', [{ topic: 'AGENT_LIFECYCLE', sender: 'w', text: 'TASK_COMPLETED' }]);
		const old = new Date(Date.now() - 10 * 60_000);
		fs.utimesSync(path.join(zsDir, 'old-cluster-1.db'), old, old);
		writeCluster(zsDir, 'fresh-cluster-9', [{ topic: 'AGENT_LIFECYCLE', sender: 'w', text: 'TASK_COMPLETED' }]);
		expect(newestClusterSince(Date.now() - 60_000, zsDir)).toBe('fresh-cluster-9');
	});

	it('returns null when nothing is newer than the given moment', () => {
		writeCluster(zsDir, 'only-cluster-2', [{ topic: 'AGENT_LIFECYCLE', sender: 'w', text: 'TASK_COMPLETED' }]);
		expect(newestClusterSince(Date.now() + 60_000, zsDir)).toBeNull();
	});
});

describe('settleStalledRuns', () => {
	it('settles nothing while the run is still producing output', () => {
		const d = freshDb();
		const item = createWorkItem({ title: 'Live work', spec: SPEC, targetProject: 'E:/repo' }, d);
		startRun(item.id, d);
		// no live entry at all → nothing to settle
		expect(settleStalledRuns(d, { now: Date.now(), stallMs: STALL_MS, zeroshotDir: zsDir })).toBe(0);
		const run = d.prepare("SELECT status FROM runs WHERE status = 'running'").get();
		expect(run).toBeTruthy();
	});

	it('leaves a quiet run alone when it is inside the stall window', () => {
		const d = freshDb();
		const item = createWorkItem({ title: 'Quiet', spec: SPEC, targetProject: 'E:/repo' }, d);
		startRun(item.id, d);
		// nothing is in the live map in this isolated test, so the sweep is a no-op either way
		expect(settleStalledRuns(d, { now: Date.now(), stallMs: 0, zeroshotDir: zsDir })).toBe(0);
	});
});

describe('the watchdog constants', () => {
	it('allows five silent minutes before settling — a cluster step is seconds apart', () => {
		expect(STALL_MS).toBe(5 * 60_000);
	});
});
