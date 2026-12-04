// ——— The settings page's URL state (gauntlet r5, 2a) ———
// `?tab=` lives in the address bar the way the inbox's does, so a tab is a link:
// /settings?tab=checks. The default tab is left out of the link.

/** The four tabs, left to right. `connection` is the default — the job most visits are for. */
export const SETTINGS_TABS = ['connection', 'checks', 'runtime', 'storage'] as const;
export type SettingsTab = (typeof SETTINGS_TABS)[number];
export const DEFAULT_SETTINGS_TAB: SettingsTab = 'connection';

/** The tab's name — the page's H1, and the word on the tab. */
export const SETTINGS_TAB_LABEL: Record<SettingsTab, string> = {
	connection: 'Connection',
	checks: 'Checks',
	runtime: 'Runtime',
	storage: 'Storage'
};

/** `?tab=` → a tab. Absent, empty or unknown (a stale or mistyped link) is the default — never an error. */
export function parseSettingsTab(raw: string | null | undefined): SettingsTab {
	return (SETTINGS_TABS as readonly string[]).includes(raw ?? '') ? (raw as SettingsTab) : DEFAULT_SETTINGS_TAB;
}

/** The query string for a tab; the default is left out so the common link stays short. */
export function settingsQuery(tab: string | null | undefined): string {
	const t = parseSettingsTab(tab);
	return t === DEFAULT_SETTINGS_TAB ? '' : `?tab=${t}`;
}
