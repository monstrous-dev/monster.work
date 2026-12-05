import { test, expect } from '@playwright/test';

// The work types: the catalogue shows every profile with its controls' current state; the detail
// page edits the delivery default and persists it; the cluster config editor validates JSON.

test('work types list, edit the delivery default, and persist it', async ({ page }) => {
	await page.goto('/work-types');
	await expect(page.getByRole('heading', { name: 'Work types' })).toBeVisible();
	for (const label of ['Default', 'Bug fix', 'Feature', 'Chore / Refactor']) {
		await expect(page.getByRole('link', { name: new RegExp(label) })).toBeVisible();
	}

	// open Bug fix and change its delivery default to push
	await page.getByRole('link', { name: /Bug fix/ }).click();
	await expect(page.getByRole('heading', { name: 'Bug fix' })).toBeVisible();
	await expect(page.getByText('Debug Workflow — a planner scopes the fix')).toBeVisible();

	await page.getByLabel('Delivery default').selectOption('push');
	await page.getByRole('button', { name: 'Save changes' }).click();
	await expect(page.getByRole('status')).toContainText('Saved');

	// the card reflects it after reload; the bundled config is untouched
	await page.goto('/work-types');
	await expect(page.getByRole('link', { name: /Bug fix/ })).toContainText('delivery · push');
	await expect(page.getByText('config · bundled')).toBeVisible();

	// restore the default so other specs see the honest baseline
	await page.getByRole('link', { name: /Bug fix/ }).click();
	await page.getByLabel('Delivery default').selectOption('leave-local');
	await page.getByRole('button', { name: 'Save changes' }).click();
	await expect(page.getByRole('status')).toContainText('Saved');

	// the config editor rejects invalid JSON without saving
	await page.getByRole('link', { name: /Feature/ }).click();
	await page.getByLabel('Cluster config JSON').fill('{ not json');
	await page.getByRole('button', { name: 'Save changes' }).click();
	await expect(page.getByRole('alert')).toContainText('not valid JSON');
});
