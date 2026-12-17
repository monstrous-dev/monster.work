import { test, expect } from '@playwright/test';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

// Settings → Agent (the tab was Runtime): the recent-runs table is gone. The tab keeps its runtime rows, the harness
// API no longer carries the recentRuns payload, and the page console stays clean.

const LEDGER = path.resolve('e2e/.ledger/monster.db');

/** Seeds one finished run so the removed table would have had a row to show. */
function seedFinishedRun(publicId: string): void {
	const db = new DatabaseSync(LEDGER);
	try {
		const item = db
			.prepare(
				`INSERT INTO work_items (publicId, title, spec, profile, status, deliveryLevel, blockedBy, createdAt, updatedAt)
				 VALUES (?, ?, 'Seeded for the settings runtime spec.', 'bugfix', 'done', 'leave-local', '[]', ?, ?)`
			)
			.run(publicId, `Settings runtime seed ${publicId}`, new Date().toISOString(), new Date().toISOString());
		db.prepare(
			`INSERT INTO runs (workItemId, runId, status, receipt, startedAt, finishedAt) VALUES (?, 'seed-settings-runtime', 'done', ?, ?, ?)`
		).run(
			Number(item.lastInsertRowid),
			JSON.stringify({ summary: 'the cluster finished clean' }),
			new Date(Date.now() - 60_000).toISOString(),
			new Date().toISOString()
		);
	} finally {
		db.close();
	}
}

test('the runtime tab renders without the recent-runs table and a clean console', async ({ page }) => {
	const publicId = `settings-runtime-${Date.now()}`;
	seedFinishedRun(publicId);

	const consoleErrors: string[] = [];
	page.on('pageerror', (err) => consoleErrors.push(`pageerror: ${err.message}`));
	page.on('console', (msg) => {
		if (msg.type() === 'error') consoleErrors.push(`console: ${msg.text()}`);
	});

	await page.goto('/settings?tab=agent');

	// the runtime rows are all still there — the tab did not lose its content with the table
	const rows = page.locator('dl.kv dt');
	await expect(rows.filter({ hasText: 'pi runtime' })).toBeVisible();
	await expect(rows.filter({ hasText: 'Background processor' })).toBeVisible();
	await expect(rows.filter({ hasText: 'Live runs' })).toBeVisible();
	await expect(rows.filter({ hasText: 'Direct-mode access' })).toBeVisible();
	await expect(rows.filter({ hasText: 'Runs at once' })).toBeVisible();

	// no recent-runs section, kicker, table or rows survive — not even a placeholder
	await expect(page.getByText('Recent runs')).toHaveCount(0);
	await expect(page.locator('table')).toHaveCount(0);

	// the harness poll keeps the tab live without errors for at least one 5 s refresh cycle
	await page.waitForTimeout(5_500);

	expect(consoleErrors, `console/page errors on the runtime tab:\n${consoleErrors.join('\n')}`).toEqual([]);
});

// The spec's link is the pre-rename one: ?tab=runtime has to land on the agent panel — same removal,
// same rows, still no table, console clean — never a default tab or an empty section left behind.
test('?tab=runtime lands on the agent panel without the recent-runs table', async ({ page }) => {
	const publicId = `settings-runtime-link-${Date.now()}`;
	seedFinishedRun(publicId);

	const consoleErrors: string[] = [];
	page.on('pageerror', (err) => consoleErrors.push(`pageerror: ${err.message}`));
	page.on('console', (msg) => {
		if (msg.type() === 'error') consoleErrors.push(`console: ${msg.text()}`);
	});

	await page.goto('/settings?tab=runtime');

	// the legacy name resolves to the agent panel — the tab bar selects Agent and the panel says so
	await expect(page).toHaveTitle('Agent · Settings · monster.work');
	await expect(page.locator('[data-tab="agent"]')).toBeVisible();
	const selected = page.getByRole('tab', { selected: true });
	await expect(selected).toHaveText('Agent');

	// the runtime rows are all there — no empty section replaced the removed table
	const rows = page.locator('dl.kv dt');
	await expect(rows.filter({ hasText: 'pi runtime' })).toBeVisible();
	await expect(rows.filter({ hasText: 'Background processor' })).toBeVisible();
	await expect(rows.filter({ hasText: 'Live runs' })).toBeVisible();
	await expect(rows.filter({ hasText: 'Direct-mode access' })).toBeVisible();
	await expect(rows.filter({ hasText: 'Runs at once' })).toBeVisible();

	// the table, its section and any placeholder are gone
	await expect(page.getByText('Recent runs')).toHaveCount(0);
	await expect(page.locator('[aria-label="Recent runs"]')).toHaveCount(0);
	await expect(page.locator('table')).toHaveCount(0);

	// one 5 s harness poll with the legacy link open — the page stays clean
	await page.waitForTimeout(5_500);

	expect(consoleErrors, `console/page errors on ?tab=runtime:\n${consoleErrors.join('\n')}`).toEqual([]);
});

test('GET /api/harness no longer carries the recentRuns payload', async ({ request }) => {
	const publicId = `settings-runtime-api-${Date.now()}`;
	seedFinishedRun(publicId);

	const r = await request.get('/api/harness');
	expect(r.status()).toBe(200);
	const body = (await r.json()) as Record<string, unknown>;
	// the seam that fed the removed table is gone, while the fields the tab still shows remain
	expect(body).not.toHaveProperty('recentRuns');
	expect(body).toHaveProperty('pi');
	expect(body).toHaveProperty('processor');
	expect(body).toHaveProperty('liveRuns');
});
