import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// The project registry, end to end: register a folder, see it with its insights, work refuses an
// unregistered folder. This is the gate that makes Chief's context real.

test('register a folder, manage it, and file work against it', async ({ page, request }) => {
	const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'mw-e2e-project-'));
	const name = `E2E Project ${Date.now()}`;

	// The OS folder picker: intercepted — no real dialog in CI. A picked folder fills the input
	// and auto-names the project; a closed dialog changes nothing.
	await page.goto('/projects');
	await page.route('**/api/projects/pick', (route) =>
		route.fulfill({ status: 200, body: JSON.stringify({ picked: path.join(repo, 'picked') }) })
	);
	await page.getByRole('button', { name: 'Browse…' }).click();
	await expect(page.getByLabel('Folder')).toHaveValue(path.join(repo, 'picked'));
	await expect(page.getByLabel('Name', { exact: true })).toHaveValue('picked');
	await page.route('**/api/projects/pick', (route) =>
		route.fulfill({ status: 200, body: JSON.stringify({ picked: null }) })
	);
	await page.getByRole('button', { name: 'Browse…' }).click();
	await expect(page.getByLabel('Folder')).toHaveValue(path.join(repo, 'picked'));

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

	// Disconnect with live work: allowed — nothing is deleted, the data just hides. The page
	// confirms with a native dialog.
	const row = page.getByRole('row', { name: new RegExp(name) });
	page.on('dialog', (d) => d.accept());
	await row.getByRole('button', { name: 'Unregister' }).click();
	await expect(page.getByRole('cell', { name })).toBeHidden();

	// The disconnected item stays in the ledger (out of sight) — its deep link still answers.
	const filedItem = (await filed.json()) as { publicId: string };
	const still = await request.get(`/api/items/${filedItem.publicId}`);
	expect(still.status(), 'disconnect never deletes').toBe(200);
	const again = await request.post('/api/projects', { data: { name: `${name} again`, path: repo } });
	expect(again.status(), await again.text()).toBe(201); // disconnect freed the folder: re-register succeeds
	await page.reload();
	await expect(page.getByRole('cell', { name: `${name} again` })).toBeVisible();

	// Clean up: drop the item, then unregister again so reruns stay clean.
	await request.post(`/api/items/${filedItem.publicId}/drop`);
	const row2 = page.getByRole('row', { name: new RegExp(`${name} again`) });
	await row2.getByRole('button', { name: 'Unregister' }).click();
	await expect(page.getByRole('cell', { name: `${name} again` })).toBeHidden();
});
