import { expect, type Locator, type Page } from '@playwright/test';

/**
 * Page object for monster.work's local UI. Role/label selectors only — the UI ships
 * no data-testids yet; when it does, swap them in here and nowhere else.
 */
export class MonsterApp {
	readonly page: Page;

	constructor(page: Page) {
		this.page = page;
	}

	/** File a work item through the intake form; lands on the item page. Returns the publicId. */
	async fileItem(title: string, spec: string): Promise<string> {
		await this.page.goto('/inbox/new');
		// the structured form (2026-12-08): the goal is the required field; the title is optional
		if (title.trim()) await this.page.getByLabel('Title', { exact: true }).fill(title);
		await this.page.getByLabel('Goal', { exact: true }).fill(spec);
		await this.page.getByRole('button', { name: 'File work item' }).click();
		await this.page.waitForURL(/\/work\/[^/]+$/);
		return publicIdFrom(this.page.url());
	}

	/** The board defaults to the Urgent tab; filed items live under Open (the tab is a URL param). */
	async gotoInbox(): Promise<void> {
		await this.page.goto('/inbox?tab=open');
	}

	/** Board rows are clickable divs with data-id — never links. */
	row(title: string): Locator {
		return this.page.locator('[data-id]').filter({ hasText: title });
	}

	/** Cleanup: close the item by hand so the test ledger stays empty (no Origin → passes the gate). */
	async drop(publicId: string): Promise<void> {
		const r = await this.page.request.post(`/api/items/${publicId}/drop`);
		expect(r.ok(), `drop ${publicId} failed: ${r.status()}`).toBeTruthy();
	}
}

export function publicIdFrom(url: string): string {
	return new URL(url).pathname.split('/').pop() as string;
}
