import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// The Tools tab + the SFE composition CLI, end to end: switch the tool on, scan a project on
// demand (the map lands in its .monster/sfe.json), then file a work item and see the automatic
// Surface · Core Feature · Entity assignment on the item page.
function fixtureProject(name: string): string {
	const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mw-e2e-sfe-'));
	const write = (rel: string, content: string) => {
		const file = path.join(dir, ...rel.split('/'));
		fs.mkdirSync(path.dirname(file), { recursive: true });
		fs.writeFileSync(file, content, 'utf8');
	};
	write('package.json', JSON.stringify({ name, type: 'module' }));
	write('src/routes/+page.svelte', '<h1>Home</h1>\n');
	write(
		'src/routes/inbox/+page.svelte',
		"<script>\nimport type { WorkItem } from '$lib/types';\nimport { acceptIntake } from '$lib/server/intake';\nconst items: WorkItem[] = [];\n</script>\n<h1>Inbox</h1>\n"
	);
	write(
		'src/routes/inbox/new/+page.svelte',
		"<script>\nimport { acceptIntake } from '$lib/server/intake';\n</script>\n<h1>New item</h1>\n"
	);
	write(
		'src/lib/server/db.ts',
		"const SQL = 'CREATE TABLE work_items (id INTEGER PRIMARY KEY, title TEXT);';\nexport const sql = SQL;\n"
	);
	write('src/lib/types.ts', 'export interface WorkItem { id: number; title: string }\n');
	write(
		'src/lib/server/intake.ts',
		"import type { WorkItem } from '../types';\nexport function acceptIntake(title: string): WorkItem {\n\treturn { id: 1, title };\n}\n"
	);
	return dir;
}

test('Tools: switch the SFE CLI on, scan a project, and an intake gets its SFE assigned', async ({ page, request }) => {
	const dir = fixtureProject('e2e-sfe');
	const name = `E2E SFE ${Date.now()}`;
	const reg = await request.post('/api/projects', { data: { name, path: dir } });
	expect(reg.ok(), await reg.text()).toBeTruthy();

	await page.goto('/tools');
	await expect(page.getByRole('heading', { name: 'Tools', level: 1 })).toBeVisible();
	const sw = page.getByRole('switch', { name: /SFE composition CLI/ });
	await expect(sw).not.toBeChecked();
	await sw.click();
	await expect(page.getByText('ON', { exact: true })).toBeVisible();

	// Scan on demand from the project table.
	const row = page.getByRole('row', { name: new RegExp(name) });
	await expect(row).toBeVisible();
	await row.getByRole('button', { name: 'Scan now' }).click();
	await expect(page.getByRole('status')).toContainText(/Scanned .* in \d+ ms/);
	expect(fs.existsSync(path.join(dir, '.monster', 'sfe.json'))).toBe(true);
	await expect(row).toContainText(/\d+ S · \d+ F · \d+ E/);

	// The item filed with the tool on gets a Surface · Core Feature · Entity from the map.
	const filed = await request.post('/api/intake', {
		data: {
			title: 'New intake form for the inbox',
			spec: 'The Inbox needs an intake step that creates a work item from the new page.',
			targetProject: dir,
			profile: 'feature'
		}
	});
	expect(filed.ok(), await filed.text()).toBeTruthy();
	const item = (await filed.json()) as {
		publicId: string;
		sfe?: { surface?: { name: string }; feature?: { name: string }; entity?: { name: string }; source: string };
	};
	expect(item.sfe).toMatchObject({
		source: 'tool',
		surface: { name: 'Inbox' },
		feature: { name: 'Intake' },
		entity: { name: 'Work Item' }
	});

	await page.goto(`/work/${item.publicId}`);
	const sfe = page.getByRole('group', { name: 'Composition (SFE)' });
	await expect(sfe).toBeVisible();
	await expect(sfe).toContainText('Inbox');
	await expect(sfe).toContainText('Intake');
	await expect(sfe).toContainText('auto-assigned by the SFE tool');

	// The New form shows the SFE section (tool on → auto-assigned, not manual inputs).
	await page.goto('/inbox/new?tab=new');
	await expect(page.getByText('Composition (SFE)')).toBeVisible();
	await expect(page.getByText('Pick a target project — the tool assigns the SFE automatically.')).toBeVisible();

	// Switch the tool back off (the ledger is shared with other specs).
	await page.goto('/tools');
	await page.getByRole('switch', { name: /SFE composition CLI/ }).click();
	await expect(page.getByText('OFF', { exact: true })).toBeVisible();
	await request.post(`/api/items/${item.publicId}/drop`);
	await request.delete(
		`/api/projects/${((await (await request.get('/api/projects')).json()) as { projects: Array<{ id: number; name: string }> }).projects.find((p) => p.name === name)?.id}`
	);
});
