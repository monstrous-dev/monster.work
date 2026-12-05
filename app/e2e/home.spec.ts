import { test, expect } from '@playwright/test';
import path from 'node:path';

// The conductor renders and offers the composer. We never actually send a message —
// that would start a real pi session; render-level assertions keep E2E deterministic.
test('the conductor greets and offers the composer', async ({ page }) => {
	await page.goto('/');
	await expect(page.getByRole('heading', { name: 'What is on your mind?' })).toBeVisible();
	await expect(page.getByLabel('Message the Chief')).toBeVisible();
});

test('a legacy transcript never renders on start — blank chat is the contract', async ({ page }) => {
	const { DatabaseSync } = await import('node:sqlite');
	const db = new DatabaseSync(path.resolve('e2e/.ledger/monster.db'));
	db.prepare("INSERT INTO home_messages (role, content, createdAt) VALUES ('assistant', 'LEGACY-TRANSCRIPT-MARKER never render this', ?)").run(new Date().toISOString());
	db.close();
	await page.goto('/');
	await expect(page.getByRole('heading', { name: 'What is on your mind?' })).toBeVisible();
	await expect(page.getByText('LEGACY-TRANSCRIPT-MARKER')).toHaveCount(0);
});
