import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { MonsterApp } from './pages/MonsterApp';

// The visual pass: one full-page screenshot per view, written to e2e/screenshots/ for vision
// review. State is seeded so no view reads as an empty shell: a registered project, items in
// several states, a note, and a chief session with one exchange.

const SHOTS = path.resolve('e2e/screenshots');

async function shot(page: import('@playwright/test').Page, name: string) {
	await page.waitForTimeout(400); // let polls and SSE settle
	fs.mkdirSync(SHOTS, { recursive: true });
	await page.screenshot({ fullPage: true, path: path.join(SHOTS, `${name}.png`) });
}

test('every view renders its content', async ({ page, request }) => {
	const app = new MonsterApp(page);
	const VISUAL_TITLE = `Visual demo item ${Date.now()} — restyle the toolbar`;
	const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'mw-visual-'));

	// state: a registered project, an item against it, a note, a dropped item
	const PROJECT = `Visual Demo ${Date.now()}`;
	const reg = await request.post('/api/projects', { data: { name: PROJECT, path: repo } });
	expect(reg.ok(), await reg.text()).toBeTruthy();
	const filed = await request.post('/api/intake', {
		data: {
			title: VISUAL_TITLE,
			spec: 'A seeded item so the item view has real content in the screenshot.',
			targetProject: repo
		}
	});
	const item = (await filed.json()) as { publicId: string };
	await request.post(`/api/items/${item.publicId}/note`, { data: { text: 'seeded operator note' } });
	const second = await request.post('/api/intake', {
		data: { title: 'Dropped demo', spec: 'Seeded, then closed for the Closed tab.' }
	});
	await request.post(`/api/items/${((await second.json()) as { publicId: string }).publicId}/drop`);

	// 0 — Work board (the homepage): the filed item shows in a group, the dropped one does not
	await page.goto('/');
	await expect(page.getByRole('heading', { name: 'Board' })).toBeVisible();
	await expect(page.locator('[data-id]').filter({ hasText: VISUAL_TITLE })).toBeVisible();
	await shot(page, '00-work-board');

	// 1 — Chief (blank start: greeting, composer, Sessions button)
	await page.goto('/chief');
	await expect(page.getByRole('heading', { name: 'What is on your mind?' })).toBeVisible();
	await shot(page, '01-chief-blank');

	// 2 — Sessions drawer open
	await page.getByRole('button', { name: 'Sessions' }).click();
	await expect(page.getByRole('dialog')).toBeVisible();
	await shot(page, '02-sessions-drawer');
	await page.keyboard.press('Escape');

	// 3 — Inbox, Open tab
	await page.goto('/inbox?tab=open');
	await expect(app.row(VISUAL_TITLE)).toBeVisible();
	await shot(page, '03-inbox-open');

	// 4 — Item detail
	await page.goto(`/work/${item.publicId}`);
	await expect(page.getByRole('heading', { level: 1 })).toContainText(VISUAL_TITLE);
	await shot(page, '04-item');

	// 5 — Intake form (the structured form lives on the New tab)
	await page.goto('/inbox/new?tab=new');
	await expect(page.getByRole('heading', { name: 'Backlog' })).toBeVisible();
	await expect(page.getByRole('textbox', { name: /^Goal/ })).toBeVisible();
	await shot(page, '05-intake');

	// 6 — Sessions page
	await page.goto('/sessions');
	await expect(page.getByRole('heading', { name: 'Sessions' })).toBeVisible();
	await shot(page, '06-sessions-page');

	// 7 — Projects page with the registered folder + insights
	await page.goto('/projects');
	await expect(page.getByRole('cell', { name: PROJECT })).toBeVisible();
	await shot(page, '07-projects');

	// 8 — Settings (Checks tab is the default system-check view)
	await page.goto('/settings');
	await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
	await shot(page, '08-settings');
});

import os from 'node:os';
