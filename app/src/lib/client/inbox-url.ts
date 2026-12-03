import { DEFAULT_INBOX_TAB, parseTab } from '$lib/tabs';
import type { InboxTab } from '$lib/types';

// ——— The mailbox's URL state (ADR-0010) ———
// `?tab=` and `?project=` live in the address bar so a view is a link: /inbox?tab=in-review.

export interface InboxUrlState {
	tab: InboxTab;
	/** An exact target path; null = every project. */
	project: string | null;
}

/** The state a URL carries. An absent or unknown tab is the default tab — a link never 400s. */
export function parseInboxUrl(search: string): InboxUrlState {
	const p = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
	return { tab: parseTab(p.get('tab')) ?? DEFAULT_INBOX_TAB, project: p.get('project')?.trim() || null };
}

/** The query string for a state — the default tab is left out so the common link stays short. */
export function inboxQuery(state: { tab?: string | null; project?: string | null }): string {
	const p = new URLSearchParams();
	// A tab that is not one of the eight is dropped, never sent: the server would answer 400.
	if (state.tab && parseTab(state.tab) && state.tab !== DEFAULT_INBOX_TAB) p.set('tab', state.tab);
	if (state.project) p.set('project', state.project);
	const s = p.toString();
	return s ? `?${s}` : '';
}

/** Switch tab, keeping the project scope. */
export function withTab(state: Partial<InboxUrlState>, tab: InboxTab): InboxUrlState {
	return { tab, project: state.project ?? null };
}

/** Scope to a project (null = every project), keeping the tab. */
export function withProject(state: Partial<InboxUrlState>, project: string | null): InboxUrlState {
	return { tab: state.tab ?? DEFAULT_INBOX_TAB, project: project?.trim() || null };
}
