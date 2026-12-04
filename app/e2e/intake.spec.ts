import { test, expect } from '@playwright/test';
import { MonsterApp } from './pages/MonsterApp';

test('file a work item through the form: fill, submit, land on the item', async ({ page }) => {
	const app = new MonsterApp(page);
	const title = `E2E intake ${Date.now()}`;

	const publicId = await app.fileItem(
		title,
		'Filed through the intake form by the E2E suite — the critical journey: fill, submit, land on the item page.'
	);
	await expect(page.getByRole('heading', { level: 1 })).toContainText(title);

	// The filed item is findable on the board.
	await app.gotoInbox();
	await expect(app.row(title)).toBeVisible();

	await app.drop(publicId);
});
