import { describe, expect, it } from 'vitest';
import { inboxQuery, parseInboxUrl, withProject, withTab } from './inbox-url';

// ——— The mailbox's URL state: a view is a link ———

describe('parseInboxUrl', () => {
	it('defaults to urgent and every project when the URL carries nothing', () => {
		expect(parseInboxUrl('')).toEqual({ tab: 'urgent', project: null });
		expect(parseInboxUrl('?')).toEqual({ tab: 'urgent', project: null });
	});

	it('reads the tab and the project, with or without the leading question mark', () => {
		expect(parseInboxUrl('?tab=in-review')).toEqual({ tab: 'in-review', project: null });
		expect(parseInboxUrl('tab=feed&project=E%3A%2Fmonster.work%2Fapp')).toEqual({
			tab: 'feed',
			project: 'E:/monster.work/app'
		});
	});

	it('an unknown tab is the default tab — a stale link never breaks the page', () => {
		expect(parseInboxUrl('?tab=intake&project=E%3A%2Fx')).toEqual({ tab: 'urgent', project: 'E:/x' });
	});

	it('a blank project is every project', () => {
		expect(parseInboxUrl('?tab=done&project=%20')).toEqual({ tab: 'done', project: null });
	});
});

describe('inboxQuery', () => {
	it('leaves the default tab out, so the common link stays short', () => {
		expect(inboxQuery({ tab: 'urgent', project: null })).toBe('');
		expect(inboxQuery({ tab: 'open', project: null })).toBe('?tab=open');
	});

	it('carries the project, encoded', () => {
		expect(inboxQuery({ tab: 'urgent', project: 'E:/monster.work/app' })).toBe('?project=E%3A%2Fmonster.work%2Fapp');
		expect(inboxQuery({ tab: 'done', project: 'E:/x y' })).toBe('?tab=done&project=E%3A%2Fx+y');
	});

	it('drops a tab that is not one of the eight', () => {
		expect(inboxQuery({ tab: 'nonsense', project: null })).toBe('');
	});
});

describe('withTab / withProject', () => {
	it('switching tab keeps the project scope, and the other way round', () => {
		const state = parseInboxUrl('?tab=open&project=E%3A%2Fx');
		expect(withTab(state, 'closed')).toEqual({ tab: 'closed', project: 'E:/x' });
		expect(withProject(state, null)).toEqual({ tab: 'open', project: null });
		expect(withProject({ tab: 'feed' }, 'E:/y')).toEqual({ tab: 'feed', project: 'E:/y' });
	});

	it('an unknown tab in the URL falls back to the default before a switch', () => {
		expect(withTab(parseInboxUrl('?tab=zzz'), 'errors')).toEqual({ tab: 'errors', project: null });
	});
});
