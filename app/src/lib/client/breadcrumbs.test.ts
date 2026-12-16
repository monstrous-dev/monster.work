import { describe, expect, it } from 'vitest';
import { breadcrumbsFor, CRUMB_LABEL_MAX } from './breadcrumbs';

// ——— The crumb bar's trail: one pure function over route + load data ———

describe('breadcrumbsFor', () => {
	it('names the board, chief and top-level destinations', () => {
		expect(breadcrumbsFor('/')).toEqual([{ label: 'Work', href: '/' }, { label: 'Board' }]);
		expect(breadcrumbsFor('/chief')).toEqual([{ label: 'Chief' }]);
		expect(breadcrumbsFor('/runs')).toEqual([{ label: 'Runs' }]);
		expect(breadcrumbsFor('/projects')).toEqual([{ label: 'Projects' }]);
		expect(breadcrumbsFor('/sessions')).toEqual([{ label: 'Sessions' }]);
		expect(breadcrumbsFor('/tools')).toEqual([{ label: 'Tools' }]);
		expect(breadcrumbsFor('/work-types')).toEqual([{ label: 'Work types' }]);
	});

	it('inbox: the tab is the leaf, Inbox links back when a tab is named', () => {
		expect(breadcrumbsFor('/inbox', { tab: 'urgent' })).toEqual([
			{ label: 'Inbox', href: '/inbox' },
			{ label: 'Urgent' }
		]);
		expect(breadcrumbsFor('/inbox', { tab: 'feed' })).toEqual([{ label: 'Inbox', href: '/inbox' }, { label: 'Feed' }]);
		expect(breadcrumbsFor('/inbox')).toEqual([{ label: 'Inbox' }]);
		expect(breadcrumbsFor('/inbox/new')).toEqual([{ label: 'Inbox', href: '/inbox' }, { label: 'Backlog' }]);
	});

	it('a work item is Inbox › title, with the title clipped to one line', () => {
		expect(breadcrumbsFor('/work/abc123', { item: { title: 'Fix the login button' } })).toEqual([
			{ label: 'Inbox', href: '/inbox' },
			{ label: 'Fix the login button' }
		]);
		const long = 'x'.repeat(CRUMB_LABEL_MAX + 20);
		const crumbs = breadcrumbsFor('/work/abc123', { item: { title: long } });
		expect(crumbs[1].label.length).toBeLessThanOrEqual(CRUMB_LABEL_MAX);
		expect(crumbs[1].label.endsWith('…')).toBe(true);
		expect(breadcrumbsFor('/work/abc123', { item: null })[1]).toEqual({ label: 'Work item' });
	});

	it('a raw session: Runs › Session › item title', () => {
		expect(breadcrumbsFor('/session/pub1', { page: { item: { title: 'Build the timer' } } })).toEqual([
			{ label: 'Runs', href: '/runs' },
			{ label: 'Session' },
			{ label: 'Build the timer' }
		]);
		expect(breadcrumbsFor('/session/pub1', { page: null }).at(-1)).toEqual({ label: 'Raw transcript' });
	});

	it('a session chat: Sessions › session title', () => {
		expect(breadcrumbsFor('/chat/key1', { info: { session: { title: 'Investigate failure' } } })).toEqual([
			{ label: 'Sessions', href: '/sessions' },
			{ label: 'Investigate failure' }
		]);
		expect(breadcrumbsFor('/chat/key1', { info: null }).at(-1)).toEqual({ label: 'Session chat' });
	});

	it('a work type page: Work types › label, falling back to the slug', () => {
		expect(breadcrumbsFor('/work-types/feature', { detail: { label: 'Feature' } })).toEqual([
			{ label: 'Work types', href: '/work-types' },
			{ label: 'Feature' }
		]);
		expect(breadcrumbsFor('/work-types/quick-fix', { detail: null, type: null })[1]).toEqual({ label: 'Quick fix' });
	});

	it('settings: Settings › tab label', () => {
		expect(breadcrumbsFor('/settings', { tab: 'runtime' })).toEqual([
			{ label: 'Settings', href: '/settings' },
			{ label: 'Runtime' }
		]);
		expect(breadcrumbsFor('/settings', { tab: 'changelog' })[1]).toEqual({ label: 'Changelog' });
		expect(breadcrumbsFor('/settings')).toEqual([{ label: 'Settings', href: '/settings' }, { label: 'Connection' }]);
	});

	it('trailing slashes and unknown paths degrade gracefully', () => {
		expect(breadcrumbsFor('/runs/')).toEqual([{ label: 'Runs' }]);
		const crumbs = breadcrumbsFor('/some/deep-page');
		expect(crumbs[0]).toEqual({ label: 'Work', href: '/' });
		expect(crumbs.at(-1)).toEqual({ label: 'Deep page' });
		expect(crumbs.at(-1)).not.toHaveProperty('href');
	});
});
