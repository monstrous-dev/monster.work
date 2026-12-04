import { test, expect } from '@playwright/test';
import { MonsterApp, publicIdFrom } from './pages/MonsterApp';

// Mailbox semantics: opening an item's page is what marks it read — so the unread dot
// must be asserted BEFORE navigating to the item, never after.
test('an API-filed item arrives unread and opens from the board', async ({ page, request }) => {
	const app = new MonsterApp(page);
	const title = `E2E mailbox ${Date.now()}`;
	let publicId: string | undefined;

	try {
		const filed = await request.post('/api/intake', {
			data: {
				title,
				spec: 'Filed directly through the API so the item exists unread for the mailbox journey.'
			}
		});
		expect(filed.ok(), await filed.text()).toBeTruthy();

		await app.gotoInbox();
		const row = app.row(title);
		await expect(row).toBeVisible();
		await expect(row.locator('[aria-label="unread"]')).toHaveCount(1);

		await row.click();
		await page.waitForURL(/\/work\/[^/]+$/);
		publicId = publicIdFrom(page.url());
		await expect(page.getByRole('heading', { level: 1 })).toContainText(title);
	} finally {
		if (publicId) await app.drop(publicId);
	}
});
