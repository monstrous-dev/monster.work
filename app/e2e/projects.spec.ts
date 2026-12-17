import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// The project registry, end to end: register a folder, see it with its trimmed stats, select a
// row to drive the sidebar (Run SFE / open SFE / danger zone), and work refuses an unregistered
// folder. This is the gate that makes Chief's context real.

const COLUMNS = ['Project', 'Folder', 'Active items', 'Total items', 'Runs', 'Failed runs', 'Last activity', 'SFE map'];

/** A minimal but valid composition map, written where the project's scan would leave it. */
function writeSfeMap(repo: string, name: string): void {
	const map = {
		version: 1,
		generatedAt: new Date().toISOString(),
		durationMs: 12,
		projectName: name,
		projectPath: repo,
		nodes: [
			{
				id: 'surface:board',
				kind: 'surface',
				name: 'Board',
				summary: 'The work board.',
				paths: ['src/routes/+page.svelte']
			},
			{
				id: 'entity:work-item',
				kind: 'entity',
				name: 'Work item',
				summary: 'A filed unit of work.',
				paths: ['src/lib/server/items.ts']
			}
		],
		links: [{ from: 'surface:board', to: 'entity:work-item', kind: 'exposes' }],
		stats: { surfaces: 1, features: 0, entities: 1, filesScanned: 3, truncated: false }
	};
	fs.mkdirSync(path.join(repo, '.monster'), { recursive: true });
	fs.writeFileSync(path.join(repo, '.monster', 'sfe.json'), JSON.stringify(map, null, 2));
}

test('register a folder, manage it, and file work against it', async ({ page, request }) => {
	const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'mw-e2e-project-'));
	const name = `E2E Project ${Date.now()}`;

	// The OS folder picker: intercepted — no real dialog in CI. The register form lives in the
	// New project modal, so the flow opens it first. A picked folder fills the input and
	// auto-names the project; a closed dialog changes nothing.
	await page.goto('/projects');
	await page.getByRole('button', { name: 'New project' }).click();
	await expect(page.getByRole('dialog', { name: 'Register a project' })).toBeVisible();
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

	// Register through the page's own form (the modal is still open).
	await page.getByLabel('Name', { exact: true }).fill(name);
	// the Folder field's accessible name includes its help line — match the prefix
	await page.getByLabel('Folder').fill(repo);
	await page.getByRole('button', { name: 'Register project' }).click();
	await expect(page.getByRole('cell', { name })).toBeVisible();

	// The command input is gone from the project page — dev commands are not edited here.
	await expect(page.getByLabel(/Dev command/)).toHaveCount(0);

	// The table carries the trimmed stats only: no Status, no Actions, no dev command column.
	await expect(page.getByRole('columnheader')).toHaveText(COLUMNS);

	// A fresh project reads sanely: zero counts, no map yet.
	const freshRow = page.getByRole('row', { name: new RegExp(name) });
	await expect(freshRow).toContainText(repo.split(/[\\/]/).pop() ?? repo);
	await expect(freshRow.getByRole('cell').nth(2)).toHaveText('0'); // active items
	await expect(freshRow.getByRole('cell').nth(3)).toHaveText('0'); // total items
	await expect(freshRow.getByRole('cell').nth(4)).toHaveText('0'); // runs
	await expect(freshRow.getByRole('cell').nth(5)).toHaveText('0'); // failed runs
	await expect(freshRow.getByRole('cell').nth(7)).toHaveText('no'); // no SFE map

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

	// Selecting a row drives the sidebar: Run SFE, the graceful no-map state (asserted before the
	// tool is switched on — switching it on bulk-queues scans that would write a map), and the hint.
	const row = page.getByRole('row', { name: new RegExp(name) });
	await row.click();
	await expect(page.getByRole('button', { name: 'Run SFE' })).toBeVisible();
	await expect(page.getByText('No composition map yet — run SFE to write one.')).toBeVisible();
	await expect(page.getByText('The SFE tool is off in Tools — a manual scan like this still runs.')).toBeVisible();

	// With the tool on the same button is enabled; the selection survives a reload.
	await request.patch('/api/tools/sfe', { data: { enabled: true } });
	await page.reload();
	await row.click();
	await expect(page.getByRole('button', { name: 'Run SFE' })).toBeEnabled();
	await request.patch('/api/tools/sfe', { data: { enabled: false } });
	await page.reload();

	// With a map on disk, the same selection offers the open-SFE control, which shows the document.
	writeSfeMap(repo, name);
	await page.reload();
	const mappedRow = page.getByRole('row', { name: new RegExp(name) });
	await expect(mappedRow.getByRole('cell').nth(7)).toContainText('yes');
	await mappedRow.click();
	await page.getByRole('button', { name: 'Open SFE' }).click();
	await expect(page.getByRole('dialog', { name: new RegExp(`SFE document — ${name}`) })).toBeVisible();
	await page.getByRole('button', { name: 'Close SFE document' }).click();

	// The danger zone: unregister the selected project through its confirmation dialog.
	await page.getByRole('button', { name: 'Unregister project' }).click();
	const confirm = page.getByRole('alertdialog');
	await expect(confirm).toBeVisible();
	await expect(confirm).toContainText(`Unregister "${name}"?`);
	await confirm.getByRole('button', { name: 'Unregister', exact: true }).click();
	await expect(page.getByRole('cell', { name })).toBeHidden();

	// The disconnected item stays in the ledger (out of sight) — its deep link still answers.
	const filedItem = (await filed.json()) as { publicId: string };
	const still = await request.get(`/api/items/${filedItem.publicId}`);
	expect(still.status(), 'disconnect never deletes').toBe(200);
	const again = await request.post('/api/projects', { data: { name: `${name} again`, path: repo } });
	expect(again.status(), await again.text()).toBe(201); // disconnect freed the folder: re-register succeeds
	await page.reload();
	await expect(page.getByRole('cell', { name: `${name} again` })).toBeVisible();

	// Clean up: drop the item, then unregister again — this time selecting with the keyboard —
	// so reruns stay clean.
	await request.post(`/api/items/${filedItem.publicId}/drop`);
	const row2 = page.getByRole('row', { name: new RegExp(`${name} again`) });
	await row2.press('Enter'); // keyboard selection drives the same sidebar
	await expect(page.getByRole('button', { name: 'Run SFE' })).toBeVisible();
	await page.getByRole('button', { name: 'Unregister project' }).click();
	await page.getByRole('alertdialog').getByRole('button', { name: 'Unregister', exact: true }).click();
	await expect(page.getByRole('cell', { name: `${name} again` })).toBeHidden();
	await expect(page.getByText('Work only happens in registered folders')).toBeVisible(); // rail falls back
});
