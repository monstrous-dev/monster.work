import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// The Tools tab + SFE composition CLI, end to end: switching the tool on queues background scans
// for registered projects, the sidebar notifies when a map is done, the Projects page runs the
// CLI on demand and opens the SFE document, and an intake gets its Surface · Core Feature ·
// Entity assigned from the fresh map.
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

test('Tools + SFE: background scan, sidebar notification, Projects run/view, auto assignment', async ({
	page,
	request
}) => {
	// The e2e ledger is shared across runs: clear leftover projects + tool state so switching SFE
	// on queues only this test's project (real users keep all their projects, of course).
	const leftovers = ((await (await request.get('/api/projects')).json()) as { projects: Array<{ id: number }> })
		.projects;
	for (const p of leftovers) await request.delete(`/api/projects/${p.id}`);
	await request.patch('/api/tools/sfe', { data: { enabled: false } });
	await request.post('/api/notifications/read', { data: { all: true } });

	const dir = fixtureProject('e2e-sfe');
	const name = `E2E SFE ${Date.now()}`;
	const reg = await request.post('/api/projects', { data: { name, path: dir } });
	expect(reg.ok(), await reg.text()).toBeTruthy();
	const projectId = ((await reg.json()) as { project: { id: number } }).project.id;

	// Switch the tool on: registered projects get a background scan queued.
	await page.goto('/tools');
	await expect(page.getByRole('heading', { name: 'Tools', level: 1 })).toBeVisible();
	const sw = page.getByRole('switch', { name: /SFE composition CLI/ });
	await expect(sw).not.toBeChecked();
	await sw.click();
	await expect(page.getByText('ON', { exact: true })).toBeVisible();

	// The scan finishes unseen — a sidebar notification (toast + unread bell) appears.
	await expect(page.getByRole('status').filter({ hasText: 'SFE map updated' })).toBeVisible({
		timeout: 12_000
	});
	expect(fs.existsSync(path.join(dir, '.monster', 'sfe.json'))).toBe(true);
	const bell = page.getByRole('button', { name: /Notifications.*unread/i });
	await expect(bell).toBeVisible();
	await bell.click();
	const tray = page.getByRole('dialog', { name: 'Notifications' });
	await expect(tray).toBeVisible();
	await expect(tray).toContainText(`SFE map updated — ${name}`);
	await page.getByRole('button', { name: 'Close notifications' }).click();

	// Projects: map counts in the trimmed table, and selecting the row drives the sidebar —
	// Run SFE (tool on) and the SFE document viewer.
	await page.goto('/projects');
	const row = page.getByRole('row', { name: new RegExp(name) });
	await expect(row).toBeVisible();
	await expect(row).toContainText(/\d+ S · \d+ F · \d+ E/);
	await row.click(); // the selection drives the sidebar
	const runBtn = page.getByRole('button', { name: 'Run SFE' });
	await expect(runBtn).toBeVisible();

	await page.getByRole('button', { name: 'Open SFE' }).click();
	const doc = page.getByRole('dialog', { name: `SFE document — ${name}` });
	await expect(doc).toBeVisible();
	await expect(doc).toContainText('Surfaces');
	await expect(doc).toContainText('Core features');
	await expect(doc).toContainText('Entities');
	await expect(doc).toContainText('Work Item');
	await expect(doc.getByText('Raw JSON')).toBeVisible();
	await page.getByRole('button', { name: 'Close SFE document' }).click();
	await expect(doc).toBeHidden();

	// Trigger the CLI from the Projects row (background): the row reports when the map is updated.
	await runBtn.click();
	await expect(page.getByRole('status').filter({ hasText: `SFE map updated for ${name}` })).toBeVisible({
		timeout: 15_000
	});
	await expect(row.getByRole('button', { name: 'Run SFE' })).toBeVisible();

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
		sfe?: {
			surface?: { name: string };
			feature?: { name: string };
			entity?: { name: string };
			source: string;
		};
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

	// Switch the tool back off and clean up (the ledger is shared with other specs).
	await page.goto('/tools');
	await page.getByRole('switch', { name: /SFE composition CLI/ }).click();
	await expect(page.getByText('OFF', { exact: true })).toBeVisible();
	await request.post('/api/notifications/read', { data: { all: true } });
	await request.post(`/api/items/${item.publicId}/drop`);
	await request.delete(`/api/projects/${projectId}`);
});
