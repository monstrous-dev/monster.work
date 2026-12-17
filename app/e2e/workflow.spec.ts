import { test, expect, type Page } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { MonsterApp } from './pages/MonsterApp';

// The whole dev-work workflow, driven end to end on the isolated server: the safe
// transitions through the real API (no pi, no zeroshot — MONSTER_NO_PROCESSOR=1), then the
// approval gate on a seeded `review` run, proven against a scratch git repository. This is
// the developer-persona walk: how each type of work moves, and what the UI claims at each step.

const LEDGER = path.resolve('e2e/.ledger/monster.db');

/** A throwaway git repository with a local bare upstream, so the engine's real `git push` works hermetically. */
function scratchRepo(): string {
	const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'mw-e2e-repo-'));
	const bare = fs.mkdtempSync(path.join(os.tmpdir(), 'mw-e2e-remote-'));
	const git = (args: string[], cwd: string) => execFileSync('git', ['-C', cwd, ...args], { stdio: 'pipe' });
	git(['init', '-b', 'main'], repo);
	git(['config', 'user.email', 'e2e@monster.work'], repo);
	git(['config', 'user.name', 'e2e'], repo);
	fs.writeFileSync(path.join(repo, 'README.md'), 'e2e scratch\n');
	git(['add', '-A'], repo);
	git(['commit', '-m', 'init'], repo);
	git(['init', '--bare', '-b', 'main'], bare);
	git(['remote', 'add', 'origin', bare], repo);
	git(['push', '-u', 'origin', 'main'], repo);
	return repo;
}

async function file(request: import('@playwright/test').APIRequestContext, title: string, spec: string) {
	const r = await request.post('/api/intake', { data: { title, spec } });
	expect(r.status(), await r.text()).toBe(201);
	return (await r.json()) as { id: number; publicId: string; status: string };
}

/** Seed a settled passing run parked at the delivery gate — run `done`, item `review`: the real shape `finishRun` leaves. */
function seedReviewRun(publicId: string, runId: string, summary: string, recap: string | null): void {
	const db = new DatabaseSync(LEDGER);
	try {
		const row = db.prepare(`SELECT id FROM work_items WHERE publicId = ?`).get(publicId) as { id: number };
		expect(row, `item ${publicId} not in ledger`).toBeTruthy();
		const now = new Date().toISOString();
		db.prepare(
			`INSERT INTO runs (workItemId, runId, status, receipt, startedAt, finishedAt) VALUES (?, ?, 'done', ?, ?, ?)`
		).run(row.id, runId, JSON.stringify({ runId, summary }), now, now);
		db.prepare(`UPDATE work_items SET status = 'review', runId = ?, recap = ?, updatedAt = ? WHERE publicId = ?`).run(
			runId,
			recap,
			now,
			publicId
		);
	} finally {
		db.close();
	}
}

/** Park the item and its newest run row in `running` — the shape a live engine leaves, no engine needed. */
function seedRunningRun(publicId: string): void {
	const db = new DatabaseSync(LEDGER);
	try {
		const row = db.prepare(`SELECT id FROM work_items WHERE publicId = ?`).get(publicId) as { id: number };
		expect(row, `item ${publicId} not in ledger`).toBeTruthy();
		const now = new Date().toISOString();
		db.prepare(
			`INSERT INTO runs (workItemId, runId, status, receipt, startedAt, finishedAt) VALUES (?, NULL, 'running', NULL, ?, NULL)`
		).run(row.id, now);
		db.prepare(`UPDATE work_items SET status = 'running', updatedAt = ? WHERE publicId = ?`).run(now, publicId);
	} finally {
		db.close();
	}
}

/** Settle the seeded live run: the engine's own verdict write, so the page's poll flips the card. */
function settleRunningRun(publicId: string): void {
	const db = new DatabaseSync(LEDGER);
	try {
		const row = db.prepare(`SELECT id FROM work_items WHERE publicId = ?`).get(publicId) as { id: number };
		expect(row, `item ${publicId} not in ledger`).toBeTruthy();
		const now = new Date().toISOString();
		db.prepare(
			`UPDATE runs SET status = 'done', receipt = ?, finishedAt = ? WHERE workItemId = ? AND status = 'running'`
		).run(JSON.stringify({ summary: 'e2e settle', engine: 'pi' }), now, row.id);
		db.prepare(`UPDATE work_items SET status = 'done', updatedAt = ? WHERE publicId = ?`).run(now, publicId);
	} finally {
		db.close();
	}
}

async function openItem(page: Page, app: MonsterApp, publicId: string) {
	await page.goto(`/work/${publicId}`);
	await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
}

test.describe('the workflow a developer drives', () => {
	test('filed work is classified, queued, annotated, blocked, and closable — no engine needed', async ({
		page,
		request
	}) => {
		const app = new MonsterApp(page);
		const title = `E2E lifecycle ${Date.now()}`;
		let publicId: string | undefined;

		const filed = await file(
			request,
			title,
			'A feature-shaped spec so the classifier journey is honest. Long enough to pass the ten-character floor.'
		);
		publicId = filed.publicId;
		expect(filed.status).toBe('captured');

		// The classifier's confirm is a pure ledger write: profile recorded, item queued.
		const classified = await (
			await request.post(`/api/items/${publicId}/classify`, { data: { profile: 'bugfix' } })
		).json();
		expect(classified.item.status).toBe('queued');
		expect(classified.item.profile).toBe('bugfix');

		// Queued work sits on the Open board, its profile chip explains what will run.
		await openItem(page, app, publicId);
		await expect(page.getByLabel('Profile')).toHaveAttribute('title', /Debug Workflow/);
		await app.gotoInbox();
		await expect(app.row(title)).toBeVisible();

		// Delivery is an item property: push means the gate will commit and push for real.
		const delivered = await (await request.post(`/api/items/${publicId}/delivery`, { data: { level: 'push' } })).json();
		expect(delivered.item.deliveryLevel).toBe('push');

		// A note lands in Updates and in the feed.
		await request.post(`/api/items/${publicId}/note`, { data: { text: 'e2e operator note' } });
		const detail = await (await request.get(`/api/items/${publicId}`)).json();
		expect(
			detail.events.some(
				(e: { kind: string; text: string }) => e.kind === 'note' && e.text.includes('e2e operator note')
			)
		).toBe(true);
		await page.goto('/inbox?tab=feed');
		// The feed keeps entries from earlier suite runs (the dev server is reused) — scope to this run's item.
		await expect(
			page.getByRole('link').filter({ hasText: title }).filter({ hasText: 'e2e operator note' })
		).toBeVisible();

		// Dependencies make an item urgent — it surfaces where attention is asked for.
		const blocker = await file(request, `${title} real blocker`, 'The item the first one waits on.');
		await (await request.post(`/api/items/${publicId}/blocked-by`, { data: { blockedBy: [blocker.publicId] } })).json();
		const blocked = await (
			await request.post(`/api/items/${publicId}/blocked-by`, { data: { blockedBy: [blocker.publicId] } })
		).json();
		expect(blocked.item.urgent).toContain('blocked');
		await page.goto('/inbox?tab=urgent');
		await expect(app.row(title).filter({ hasText: 'blocked by' })).toBeVisible();

		// By-hand close: the item leaves the active boards.
		await request.post(`/api/items/${publicId}/drop`);
		const dropped = await (await request.get(`/api/items/${publicId}`)).json();
		expect(dropped.status).toBe('dropped');
		await page.goto('/inbox?tab=closed');
		await expect(app.row(title)).toBeVisible();
		publicId = undefined; // already closed; nothing to clean up
		await app.drop(blocker.publicId).catch(() => {});
	});

	test('the delivery gate on a seeded review run: honest copy, real push, real done', async ({ page, request }) => {
		const app = new MonsterApp(page);
		const repo = scratchRepo();
		const title = `E2E gate ${Date.now()}`;
		let publicId: string | undefined;

		const filed = await file(
			request,
			title,
			'Feature work seeded to review so the gate can be driven without a zeroshot run.'
		);
		publicId = filed.publicId;
		// The registry gates targets: the scratch repo must be registered before classify can pin it.
		const reg = await request.post('/api/projects', { data: { name: 'E2E gate scratch', path: repo } });
		expect(reg.status(), await reg.text()).toBe(201);
		await request.post(`/api/items/${publicId}/classify`, { data: { profile: 'feature', targetProject: repo } });
		await request.post(`/api/items/${publicId}/delivery`, { data: { level: 'push' } });
		seedReviewRun(
			publicId,
			`seed-${publicId}`,
			'the validator passed the build — it waits on your delivery yes',
			'Seeded recap: one file changed, validator verdict pass, parked at the gate.'
		);
		// What the run leaves behind: the work product in the target project, ready to deliver.
		fs.writeFileSync(path.join(repo, 'feature.txt'), 'shipped by the seeded run\n');

		const detail = await (await request.get(`/api/items/${publicId}`)).json();
		expect(detail.status).toBe('review');
		expect(detail.phase).toBe('awaiting-approval');
		expect(detail.runs[0].summary).toBe('the validator passed the build — it waits on your delivery yes');

		// The gate says exactly what Approve will do at push — no more than the engine does.
		await openItem(page, app, publicId);
		await expect(page.getByText('Approval gate')).toBeVisible();
		await expect(page.getByText('Delivery push awaits your yes')).toBeVisible();
		await expect(page.getByText(/commits the project's working tree and pushes/)).toBeVisible();
		// The recap arrives collapsed (C3) — a passing run's receipt waits for a click.
		const recap = page.getByText('Seeded recap: one file changed, validator verdict pass, parked at the gate.');
		await expect(recap).toBeHidden();
		await page.getByText('Recap', { exact: true }).click();
		await expect(recap).toBeVisible();
		// The picker offers only what the engine can deliver: leave local and push — no pr/ship promises.
		await expect(page.getByLabel('Delivery level').locator('option')).toHaveCount(2);

		// Approve runs the engine's real git: a commit in the scratch repo, pushed to its bare upstream.
		const approved = await (await request.post(`/api/items/${publicId}/approve`)).json();
		expect(approved.item.status).toBe('done');
		expect(approved.delivery.stub).toBe(false);
		expect(approved.delivery.summary).toContain('pushed');
		const log = execFileSync('git', ['-C', repo, 'log', '--oneline'], { encoding: 'utf8' });
		expect(log).toContain(`${title} (monster.work ${publicId})`);
		const ahead = execFileSync('git', ['-C', repo, 'rev-parse', 'origin/main', 'main'], { encoding: 'utf8' });
		const [remote, local] = ahead.trim().split('\n');
		expect(remote).toBe(local); // the push actually arrived

		// The gate journey wrote its milestone on the feed. The note's prose may be cleaned (git push
		// output is all machine text), so assert the item's entry, not its words.
		await page.goto('/inbox?tab=feed');
		await expect(page.getByRole('tabpanel').getByRole('link').filter({ hasText: title })).toBeVisible();
		publicId = undefined; // done; keep the ledger tidy anyway
		await app.drop(filed.publicId).catch(() => {});
		// the registry too: this run's scratch registration, so reruns never accumulate rows
		const projects = (await (await request.get('/api/projects')).json()).projects as Array<{ id: number; path: string }>;
		const mine = projects.find((p) => p.path === repo);
		if (mine) await request.delete(`/api/projects/${mine.id}`);
	});

	test('reject at the gate sends the work back to the queue with the reason', async ({ page, request }) => {
		const app = new MonsterApp(page);
		const title = `E2E reject ${Date.now()}`;
		const filed = await file(request, title, 'Work that will fail the human gate and return to the queue.');
		const publicId = filed.publicId;
		await request.post(`/api/items/${publicId}/classify`, { data: { profile: 'chore' } });
		await request.post(`/api/items/${publicId}/delivery`, { data: { level: 'push' } });
		seedReviewRun(publicId, `seed-${publicId}`, 'the worker finished; the delivery level asks for a human', null);

		const rejected = await (
			await request.post(`/api/items/${publicId}/reject`, { data: { note: 'the fix misses the second call site' } })
		).json();
		expect(rejected.item.status).toBe('queued');
		expect(rejected.item.lastRunNote).toBe('the fix misses the second call site');

		await openItem(page, app, publicId);
		await expect(page.getByText('the fix misses the second call site')).toBeVisible();
		await app.gotoInbox();
		await expect(app.row(title)).toBeVisible(); // queued → back on the Open board

		await app.drop(publicId);
	});

	test('a live run shows the Execute card tail, and it leaves when the run settles', async ({ page, request }) => {
		const app = new MonsterApp(page);
		const title = `E2E live tail ${Date.now()}`;
		const filed = await file(
			request,
			title,
			'A chore-shaped spec parked mid-run so the live tail can be driven without an engine.'
		);
		const publicId = filed.publicId;
		seedRunningRun(publicId);

		await openItem(page, app, publicId);
		// The tail rides the Execute card while the run is live — quiet before any frame lands
		// (both engines bridge into the same run-log stream, so the element is engine-agnostic).
		const tail = page.getByTestId('live-tail');
		await expect(tail).toBeVisible();
		await expect(tail).toContainText('waiting for output');

		// The engine settles: the poll flips the item, and the tail leaves with the live state.
		settleRunningRun(publicId);
		await expect(tail).toBeHidden({ timeout: 15_000 });
		await expect(page.getByTestId('live-tail')).toHaveCount(0);

		await app.drop(publicId);
	});
});
