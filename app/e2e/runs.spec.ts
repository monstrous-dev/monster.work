import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

// The /runs ledger: a seeded run shows with its archetype, verdict, duration and reason; the
// status chips filter; chief parity for the cross-item overview.

const LEDGER = path.resolve('e2e/.ledger/monster.db');

test('the runs ledger lists a seeded run with verdict, duration and reason, and the chips filter', async ({ page }) => {
	const publicId = `runs-seed-${Date.now()}`;
	// The title carries the publicId: the e2e ledger survives suite reruns (reused server), and
	// older 'Runs seed item' seeds must never match this run's row locators.
	const title = `Runs seed item ${publicId} — the one the ledger shows`;
	const db = new DatabaseSync(LEDGER);
	try {
		const item = db
			.prepare(
				`INSERT INTO work_items (publicId, title, spec, profile, status, deliveryLevel, blockedBy, createdAt, updatedAt)
				 VALUES (?, ?, 'Seeded for the /runs ledger spec.', 'bugfix', 'done', 'leave-local', '[]', ?, ?)`
			)
			.run(publicId, title, new Date().toISOString(), new Date().toISOString());
		const started = new Date(Date.now() - 5 * 60_000).toISOString();
		const finished = new Date().toISOString();
		db.prepare(
			`INSERT INTO runs (workItemId, runId, status, receipt, startedAt, finishedAt) VALUES (?, 'seed-runs-1', 'done', ?, ?, ?)`
		).run(Number(item.lastInsertRowid), JSON.stringify({ summary: 'the cluster finished clean' }), started, finished);
	} finally {
		db.close();
	}

	await page.goto('/runs');
	await expect(page.getByRole('heading', { name: 'Runs' })).toBeVisible();

	const row = page.getByRole('row', { name: new RegExp(publicId) }).first(); // newest = this run's seed
	await expect(row).toBeVisible();
	await expect(row).toContainText('bugfix');
	await expect(row).toContainText('5m'); // duration ≈ the seeded 5 minutes
	await expect(row).toContainText('the cluster finished clean');

	// chips: counts include this run; the failed filter hides it
	await expect(page.getByRole('button', { name: /all \d+/ })).toBeVisible();
	await page.getByRole('button', { name: /^failed/ }).click();
	await expect(page.getByRole('row', { name: new RegExp(publicId) }).first()).toBeHidden();
	await page.getByRole('button', { name: /^all/ }).click();
	await expect(page.getByRole('row', { name: new RegExp(publicId) }).first()).toBeVisible();

	// a run with a failing verdict shows its reason, not its summary
	const db2 = new DatabaseSync(LEDGER);
	try {
		const row = db2.prepare(`SELECT id FROM work_items WHERE publicId = ?`).get(publicId) as { id: number };
		db2
			.prepare(
				`INSERT INTO runs (workItemId, runId, status, receipt, startedAt, finishedAt) VALUES (?, 'seed-runs-2', 'failed', ?, ?, ?)`
			)
			.run(
				row.id,
				JSON.stringify({ summary: 'the build ran', error: "node 'build' failed: type errors" }),
				new Date(Date.now() - 60_000).toISOString(),
				new Date().toISOString()
			);
	} finally {
		db2.close();
	}
	await page.reload();
	await expect(page.getByRole('row', { name: new RegExp(publicId) }).first()).toContainText("node 'build' failed");
});
