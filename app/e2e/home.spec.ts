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
