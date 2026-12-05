import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// The project registry, end to end: register a folder, see it with its insights, work refuses an
// unregistered folder. This is the gate that makes Chief's context real.

test('register a folder, manage it, and file work against it', async ({ page, request }) => {
	const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'mw-e2e-project-'));
	const name = `E2E Project ${Date.now()}`;

	// Register through the page's own form.
	await page.goto('/projects');
	await page.getByLabel('Name', { exact: true }).fill(name);
	// the Folder field's accessible name includes its help line — match the prefix
	await page.getByLabel('Folder').fill(repo);
	await page.getByRole('button', { name: 'Register project' }).click();
	await expect(page.getByRole('cell', { name })).toBeVisible();

	// Insights columns exist and read sanely for a fresh project (scoped: earlier runs leave rows).
	const freshRow = page.getByRole('row', { name: new RegExp(name) });
	await expect(freshRow.getByRole('cell', { name: /0 active · 0 total/ })).toBeVisible();

	// Intake accepts the registered folder…
	const filed = await request.post('/api/intake', {
		data: {
			title: `${name} work`,
			spec: 'Filed against a registered project to prove the gate accepts it.',
			targetProject: repo
		}
	});
	expect(filed.ok(), await filed.text()).toBeTruthy();

	// …and refuses the same work against an unregistered folder.
	const unregistered = path.join(os.tmpdir(), 'mw-e2e-not-registered');
	const refused = await request.post('/api/intake', {
		data: {
			title: `${name} ghost`,
			spec: 'Filed against an unregistered folder to prove the gate refuses it.',
			targetProject: unregistered
		}
	});
	expect(refused.status()).toBe(400);
	expect(await refused.json()).toMatchObject({ error: expect.stringContaining('not registered') });

	// Unregister with active work is refused; the row stays. The page confirms with a native dialog.
	const row = page.getByRole('row', { name: new RegExp(name) });
	page.on('dialog', (d) => d.accept());
	await row.getByRole('button', { name: 'Unregister' }).click();
	await expect(page.getByRole('alert')).toContainText('active work items');
	await expect(page.getByRole('cell', { name })).toBeVisible();

	// Clean up: the item first (so the registry frees), then the folder row.
	const detail = await (await request.get('/api/items')).json();
	const mine = detail.items.find((i: { title: string }) => i.title === `${name} work`);
	await request.post(`/api/items/${mine.publicId}/drop`);
	await row.getByRole('button', { name: 'Unregister' }).click();
	await expect(page.getByRole('cell', { name })).toBeHidden();
});
