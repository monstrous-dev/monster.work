import { TAB_LABEL, type InboxTab } from '$lib/tabs';
import { DEFAULT_SETTINGS_TAB, SETTINGS_TAB_LABEL, type SettingsTab } from '$lib/client/settings-url';

// ——— the crumb bar's trail: one pure function from the route + its load data to the crumbs ———
// The layout draws the bar; the trail names where the person is inside the app's one hierarchy
// (the left rail's destinations are the roots; a tab, an item or a work type is the leaf).

/** The static routes a trail can link to (a literal union so href={resolve(c.href)} type-checks). */
export type CrumbHref = '/' | '/inbox' | '/runs' | '/sessions' | '/work-types' | '/settings';

export interface Crumb {
	label: string;
	/** Where the crumb leads; the last (current) crumb carries none. */
	href?: CrumbHref;
}

/** The slice of each page's load data the trail reads. Everything is optional. */
export interface CrumbData {
	tab?: string;
	item?: { title?: string } | null;
	detail?: { label?: string } | null;
	type?: { label?: string } | null;
	info?: { session?: { title?: string } | null } | null;
	page?: { item?: { title?: string } | null } | null;
}

/** Long item titles are clipped — the trail stays one line, the page keeps the full title. */
export const CRUMB_LABEL_MAX = 44;

const clip = (text: string, max = CRUMB_LABEL_MAX): string => {
	const clean = text.trim();
	return clean.length <= max ? clean : `${clean.slice(0, max - 1).trimEnd()}…`;
};

const titleCase = (segment: string): string =>
	segment.length === 0 ? segment : segment[0].toUpperCase() + segment.slice(1).replaceAll('-', ' ');

export function breadcrumbsFor(path: string, data: CrumbData = {}): Crumb[] {
	const p = (path.length > 1 ? path.replace(/\/+$/, '') : path) || '/';

	if (p === '/') return [{ label: 'Work', href: '/' }, { label: 'Board' }];
	if (p === '/chief') return [{ label: 'Chief' }];

	if (p === '/inbox') {
		const tab = typeof data.tab === 'string' ? data.tab : '';
		const label = TAB_LABEL[tab as InboxTab];
		return label ? [{ label: 'Inbox', href: '/inbox' }, { label }] : [{ label: 'Inbox' }];
	}
	if (p === '/inbox/new') return [{ label: 'Inbox', href: '/inbox' }, { label: 'Backlog' }];
	if (p.startsWith('/work/')) {
		const title = data.item?.title;
		return [{ label: 'Inbox', href: '/inbox' }, { label: title ? clip(title) : 'Work item' }];
	}

	if (p === '/runs') return [{ label: 'Runs' }];
	if (p.startsWith('/session/')) {
		const title = data.page?.item?.title;
		return [{ label: 'Runs', href: '/runs' }, { label: 'Session' }, { label: title ? clip(title) : 'Raw transcript' }];
	}

	if (p === '/projects') return [{ label: 'Projects' }];
	if (p === '/sessions') return [{ label: 'Sessions' }];
	if (p.startsWith('/chat/')) {
		const title = data.info?.session?.title;
		return [{ label: 'Sessions', href: '/sessions' }, { label: title ? clip(title) : 'Session chat' }];
	}

	if (p === '/work-types') return [{ label: 'Work types' }];
	if (p.startsWith('/work-types/')) {
		const slug = p.slice('/work-types/'.length);
		const label = data.detail?.label ?? data.type?.label ?? titleCase(decodeURIComponent(slug));
		return [{ label: 'Work types', href: '/work-types' }, { label: clip(label) }];
	}

	if (p === '/tools') return [{ label: 'Tools' }];

	if (p === '/settings') {
		const tab = typeof data.tab === 'string' ? (data.tab as SettingsTab) : DEFAULT_SETTINGS_TAB;
		const label = SETTINGS_TAB_LABEL[tab] ?? SETTINGS_TAB_LABEL[DEFAULT_SETTINGS_TAB];
		return [{ label: 'Settings', href: '/settings' }, { label }];
	}

	// anything else (an error page, a route without a trail): the path's own segments
	const segments = p.split('/').filter(Boolean);
	if (segments.length === 0) return [{ label: 'Work', href: '/' }, { label: 'Board' }];
	// unknown paths stay a plain trail (no guessed links — the route types do not know them)
	return [
		{ label: 'Work', href: '/' },
		...segments.map((segment) => ({ label: clip(titleCase(decodeURIComponent(segment))) }))
	];
}
