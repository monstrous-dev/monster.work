import { test, expect } from '@playwright/test';
import path from 'node:path';

// The work board is the homepage: every ticket that is not closed, grouped by what it asks of
// you. Render-level assertions keep E2E deterministic — no runs are started here.
test('the board groups the live ledger, closed items never render', async ({ page }) => {
	const { DatabaseSync } = await import('node:sqlite');
	const db = new DatabaseSync(path.resolve('e2e/.ledger/monster.db'));
	const now = new Date().toISOString();
	// idempotent across runs: the e2e ledger persists, so clear the two rows before seeding
	db.prepare("DELETE FROM work_items WHERE publicId IN ('board-open-ticket-1', 'board-closed-ticket-1')").run();
	db.prepare(
		"INSERT INTO work_items (publicId, title, spec, status, deliveryLevel, deliverySet, blockedBy, createdAt, updatedAt) VALUES (?, ?, '', 'queued', 'leave-local', 0, '[]', ?, ?)"
	).run('board-open-ticket-1', 'BoardE2E queued ticket', now, now);
	db.prepare(
		"INSERT INTO work_items (publicId, title, spec, status, deliveryLevel, deliverySet, blockedBy, createdAt, updatedAt) VALUES (?, ?, '', 'dropped', 'leave-local', 0, '[]', ?, ?)"
	).run('board-closed-ticket-1', 'BoardE2E closed ticket', now, now);
	db.close();

	await page.goto('/');
	await expect(page.getByRole('heading', { name: 'Board' })).toBeVisible();
	await expect(page.locator('[data-id]').filter({ hasText: 'BoardE2E queued ticket' })).toBeVisible();
	await expect(page.locator('[data-id]').filter({ hasText: 'BoardE2E closed ticket' })).toHaveCount(0);
	await page.getByRole('link', { name: 'BoardE2E queued ticket' }).click();
	await expect(page).toHaveURL(/\/work\/board-open-ticket-1$/);
});

test('the Chief conductor greets and offers the composer', async ({ page }) => {
	await page.goto('/chief');
	await expect(page.getByRole('heading', { name: 'What is on your mind?' })).toBeVisible();
	await expect(page.getByLabel('Message the Chief')).toBeVisible();
});

test('a legacy transcript never renders on start — blank chat is the contract', async ({ page }) => {
	const { DatabaseSync } = await import('node:sqlite');
	const db = new DatabaseSync(path.resolve('e2e/.ledger/monster.db'));
	db.prepare(
		"INSERT INTO home_messages (role, content, createdAt) VALUES ('assistant', 'LEGACY-TRANSCRIPT-MARKER never render this', ?)"
	).run(new Date().toISOString());
	db.close();
	await page.goto('/chief');
	await expect(page.getByRole('heading', { name: 'What is on your mind?' })).toBeVisible();
	await expect(page.getByText('LEGACY-TRANSCRIPT-MARKER')).toHaveCount(0);
});

test("the New session button sits on the switch row's left, wearing the project-table button recipe", async ({
	page
}) => {
	await page.goto('/chief');
	const row = page.locator('.home-top');
	const btn = row.getByRole('button', { name: 'New session' });
	await expect(btn).toBeVisible();
	// the project page's far-right table actions are Button variant=outline size=sm — the same
	// recipe classes must land here, so padding/colour/hover/focus match exactly
	const cls = await btn.getAttribute('class');
	for (const recipe of ['ui-btn', 'ui-btn-outline', 'ui-btn-sm']) {
		expect(cls).toContain(recipe);
	}
	// same row, left of the switch; the switch keeps the row's right edge
	const btnBox = (await btn.boundingBox())!;
	const switchBox = (await row.getByRole('tablist').boundingBox())!;
	const rowBox = (await row.boundingBox())!;
	expect(btnBox.y).toBeLessThan(switchBox.y + switchBox.height);
	expect(switchBox.y).toBeLessThan(btnBox.y + btnBox.height);
	expect(btnBox.x + btnBox.width).toBeLessThan(switchBox.x);
	// the switch keeps the row's right gutter (the sp-5 padding is its seat, per .home-top)
	const padRight = await row.evaluate((el) => parseFloat(getComputedStyle(el).paddingRight));
	expect(Math.abs(switchBox.x + switchBox.width - (rowBox.x + rowBox.width - padRight))).toBeLessThan(2);
});

test('clicking New session starts a blank chief conversation', async ({ page }) => {
	await page.goto('/chief');
	// the wire contract: fresh: true points the conductor at a blank session (the same POST the
	// Sessions drawer's "New chat" makes); the fresh stream then replays the empty greeting
	const activating = page.waitForRequest(
		(r) => r.method() === 'POST' && r.url().includes('/api/home/sessions/activate')
	);
	await page.getByRole('button', { name: 'New session' }).click();
	const req = await activating;
	expect(req.postDataJSON()).toEqual({ fresh: true });
	await expect(page.getByRole('heading', { name: 'What is on your mind?' })).toBeVisible();
	// and the canvas is a managed one — a chief session lives there
	await expect(page.getByRole('tab', { name: 'Managed' })).toHaveAttribute('aria-selected', 'true');
});

test('New session from direct mode flips the canvas home and starts the blank chief chat', async ({ page }) => {
	await page.goto('/chief');
	await page.getByRole('tab', { name: 'Direct' }).click();
	// no project yet: the picker opens under the switch — the button stays clickable beside it
	await expect(page.getByRole('dialog', { name: 'Choose a project' })).toBeVisible();
	const activating = page.waitForRequest(
		(r) => r.method() === 'POST' && r.url().includes('/api/home/sessions/activate')
	);
	await page.getByRole('button', { name: 'New session' }).click();
	const req = await activating;
	expect(req.postDataJSON()).toEqual({ fresh: true });
	await expect(page.getByRole('tab', { name: 'Managed' })).toHaveAttribute('aria-selected', 'true');
	await expect(page.getByRole('heading', { name: 'What is on your mind?' })).toBeVisible();
});
