import { test, expect } from '@playwright/test';

// The conductor renders and offers the composer. We never actually send a message —
// that would start a real pi session; render-level assertions keep E2E deterministic.
test('the conductor greets and offers the composer', async ({ page }) => {
	await page.goto('/');
	await expect(page.getByRole('heading', { name: 'What is on your mind?' })).toBeVisible();
	await expect(page.getByLabel('Message the conductor')).toBeVisible();
});
