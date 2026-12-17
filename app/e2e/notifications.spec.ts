import { test, expect } from '@playwright/test';
import path from 'node:path';

// The notifications tray's stacking (regression): the app header's backdrop-filter makes it a
// stacking context, which used to trap the panel's z-index — the board's positioned content
// (the live-run card's animated ring, hover lifts) painted over the open panel. The panel and
// toast portal to <body> now, so the panel's z-index (80) beats every page surface while the
// modal shell (overlay 90 / dialog 91) still covers it. Hit-tests below read real paint order
// via document.elementFromPoint — a z-index assertion alone could never catch the trap.

test('the open notifications panel covers the board’s in-flight run card', async ({ page }) => {
	const { DatabaseSync } = await import('node:sqlite');
	const db = new DatabaseSync(path.resolve('e2e/.ledger/monster.db'));
	const now = new Date().toISOString();
	// idempotent across runs: the e2e ledger persists, so clear the rows before seeding
	db.prepare("DELETE FROM work_items WHERE publicId = 'board-live-run-card'").run();
	db.prepare("DELETE FROM notifications WHERE title = 'Panel stacking regression'").run();
	db.prepare(
		"INSERT INTO work_items (publicId, title, spec, status, deliveryLevel, deliverySet, blockedBy, createdAt, updatedAt) VALUES (?, ?, '', 'running', 'leave-local', 0, '[]', ?, ?)"
	).run('board-live-run-card', 'BoardE2E live ticket', now, now);
	db.prepare(
		"INSERT INTO notifications (kind, title, body, createdAt) VALUES ('sfe-scan', 'Panel stacking regression', 'the open panel must paint over the board', ?)"
	).run(now);
	db.close();

	// one board column (≤1080px) so the card reaches the panel's x-range at the viewport's right
	await page.setViewportSize({ width: 1000, height: 800 });
	await page.goto('/');
	await expect(page.getByRole('heading', { name: 'Board' })).toBeVisible();

	const bell = page.getByRole('button', { name: /^Notifications/ });
	await bell.click();
	const panel = page.getByRole('dialog', { name: 'Notifications' });
	await expect(panel).toBeVisible();
	// the tray's content survived the portal: the seeded item renders, close still works
	await expect(panel.getByText('Panel stacking regression')).toBeVisible();

	const hit = await page.evaluate(() => {
		const panel = document.querySelector('.notif-panel');
		const card = document.querySelector<HTMLElement>('[data-id="board-live-run-card"]');
		if (!panel || !card) return { found: false, covered: false, top: null as string | null };
		// bring the card into the panel's band regardless of what the groups above it push around
		card.scrollIntoView({ block: 'start' });
		const p = panel.getBoundingClientRect();
		const c = card.getBoundingClientRect();
		const x = Math.min(p.right, c.right) - Math.max(p.left, c.left);
		const y = Math.min(p.bottom, c.bottom) - Math.max(p.top, c.top);
		if (x <= 0 || y <= 0) return { found: true, covered: false, top: 'no-overlap' };
		const el = document.elementFromPoint(Math.max(p.left, c.left) + x / 2, Math.max(p.top, c.top) + y / 2);
		return {
			found: true,
			covered: el !== null && (el === panel || panel.contains(el)),
			top: el ? `${el.tagName.toLowerCase()}.${el.className}` : null
		};
	});
	expect(hit.found, 'the open panel and the in-flight card must both render').toBe(true);
	expect(hit.covered, `the panel must win the hit test over the card (top element: ${hit.top})`).toBe(true);

	await page.getByRole('button', { name: 'Close notifications' }).click();
	await expect(panel).toBeHidden();
});

test('a modal and its backdrop still cover the open notifications panel', async ({ page }) => {
	await page.goto('/projects');
	const bell = page.getByRole('button', { name: /^Notifications/ });
	await bell.click();
	const panel = page.getByRole('dialog', { name: 'Notifications' });
	await expect(panel).toBeVisible();

	await page.getByRole('button', { name: 'New project' }).click();
	const dialog = page.getByRole('dialog', { name: 'Register a project' });
	await expect(dialog).toBeVisible();

	const hit = await page.evaluate(() => {
		const panel = document.querySelector('.notif-panel');
		const overlay = document.querySelector('.ui-overlay');
		const dialog = document.querySelector('.ui-dialog');
		if (!panel || !overlay || !dialog) return { present: false, covered: false, top: null as string | null };
		const p = panel.getBoundingClientRect();
		// a point inside the panel at its right end — beside the centred dialog, so the backdrop
		// itself must be the thing painting there
		const el = document.elementFromPoint(p.right - 20, p.top + 20);
		return {
			present: true,
			covered: el !== null && (el === overlay || overlay.contains(el) || el === dialog || dialog.contains(el)),
			top: el ? `${el.tagName.toLowerCase()}.${el.className}` : null
		};
	});
	expect(hit.present, 'panel, overlay and dialog must all be in the page').toBe(true);
	expect(hit.covered, `the modal shell must win the hit test over the panel (top element: ${hit.top})`).toBe(true);
});
