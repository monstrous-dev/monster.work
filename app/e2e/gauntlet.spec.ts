import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// The gauntlet capture (2026-12-08): one full-page screenshot per audited surface, written to
// e2e/screenshots/gauntlet/ for the Gestalt critics. State is seeded: a project, items in two
// states, a filed item's page, and the direct mode's picker + arm card.

const SHOTS = path.resolve('e2e/screenshots/gauntlet');

async function shot(page: import('@playwright/test').Page, name: string) {
	await page.waitForTimeout(400);
	fs.mkdirSync(SHOTS, { recursive: true });
	await page.screenshot({ fullPage: true, path: path.join(SHOTS, `${name}.png`) });
}

async function seed(
	page: import('@playwright/test').Page
): Promise<{ projectPath: string; itemName: string; publicId: string }> {
	const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'mw-gauntlet-'));
	const projectName = `Gauntlet Demo ${Date.now()}`;
	const reg = await page.request.post('/api/projects', { data: { name: projectName, path: repo } });
	expect(reg.ok(), await reg.text()).toBeTruthy();
	const body = (await reg.json()) as { project: { path: string } };

	const itemName = `Gauntlet: restyle the toolbar buttons ${Date.now()}`;
	const filed = await page.request.post('/api/intake', {
		data: {
			title: itemName,
			spec: '## Goal\n\nThe toolbar reads at a glance.\n\n## Requirements\n\n- one chip recipe\n- aligned baselines\n\n## Criteria\n\n- the toolbar passes the Gestalt sweep',
			targetProject: body.project.path,
			profile: 'feature'
		}
	});
	expect(filed.ok(), await filed.text()).toBeTruthy();
	const filedBody = (await filed.json()) as { publicId: string };

	// a second item so the backlog table has two rows
	await page.request.post('/api/intake', {
		data: {
			title: `Gauntlet: fix the counter off-by-one ${Date.now()}`,
			spec: '## Goal\n\nbump() counts up.\n\n## Requirements\n\n- bump() increments by one\n\n## Criteria\n\n- npm test passes',
			targetProject: body.project.path,
			profile: 'bugfix'
		}
	});
	return { projectPath: body.project.path, itemName, publicId: filedBody.publicId };
}

test('capture every audited surface', async ({ page }) => {
	const state = await seed(page);
	await page.setViewportSize({ width: 1440, height: 900 });

	// chief (managed) — the workbench chat lives at /chief; the homepage is the work board
	await page.goto('/chief');
	await page.waitForTimeout(600);
	await shot(page, '01-chief-managed');

	// the work board (the homepage)
	await page.goto('/');
	await page.waitForTimeout(600);
	await shot(page, '01b-work-board');

	// chief (direct): switch, no project chosen yet in this session state -> picker open
	await page.goto('/chief');
	await page.getByRole('tab', { name: 'Direct' }).click();
	await page.waitForTimeout(500);
	await shot(page, '02-home-direct-picker');

	// inbox (open tab)
	await page.goto('/inbox?tab=open');
	await page.waitForTimeout(500);
	await shot(page, '03-inbox-open');

	// backlog: three tabs
	await page.goto('/inbox/new?tab=backlog');
	await page.waitForTimeout(500);
	await shot(page, '04-backlog-tab');
	await page.goto('/inbox/new?tab=new');
	await page.waitForTimeout(500);
	await shot(page, '05-backlog-new');
	await page.goto('/inbox/new?tab=ideate');
	await page.waitForTimeout(500);
	await shot(page, '06-backlog-ideate');

	// the work item page
	await page.goto(`/work/${state.publicId}`);
	await page.waitForTimeout(600);
	await shot(page, '07-work-item');

	// projects
	await page.goto('/projects');
	await page.waitForTimeout(500);
	await shot(page, '08-projects');

	// settings, one shot per tab
	for (const t of ['connection', 'pairing', 'checks', 'runtime', 'advanced', 'storage', 'demo']) {
		await page.goto(`/settings?tab=${t}`);
		await page.waitForTimeout(400);
		await shot(page, `09-settings-${t}`);
	}

	// runs
	await page.goto('/runs');
	await page.waitForTimeout(500);
	await shot(page, '10-runs');
});
