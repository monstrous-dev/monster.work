import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS_TAB, parseSettingsTab, SETTINGS_TABS, settingsQuery } from '$lib/client/settings-url';

// The settings page's tab param (gauntlet r5, 2a/3): URL-driven like the inbox's.

describe('parseSettingsTab — ?tab= to a tab', () => {
	it('knows the eight tabs, in order, with connection first and changelog last', () => {
		expect(SETTINGS_TABS).toEqual([
			'connection',
			'pairing',
			'checks',
			'agent',
			'advanced',
			'storage',
			'demo',
			'changelog'
		]);
		expect(DEFAULT_SETTINGS_TAB).toBe('connection');
	});

	it('reads each tab', () => {
		expect(parseSettingsTab('connection')).toBe('connection');
		expect(parseSettingsTab('checks')).toBe('checks');
		expect(parseSettingsTab('agent')).toBe('agent');
		expect(parseSettingsTab('storage')).toBe('storage');
	});

	it('a pre-rename runtime link parses to the Agent panel — the same tab under its new name', () => {
		expect(parseSettingsTab('runtime')).toBe('agent');
	});

	it('an absent tab is the default', () => {
		expect(parseSettingsTab(null)).toBe('connection');
		expect(parseSettingsTab(undefined)).toBe('connection');
		expect(parseSettingsTab('')).toBe('connection');
	});

	it('an invalid tab is the default — a stale link never fails', () => {
		expect(parseSettingsTab('system')).toBe('connection');
		expect(parseSettingsTab('CHECKS')).toBe('connection');
		expect(parseSettingsTab(' checks ')).toBe('connection');
		expect(parseSettingsTab('urgent')).toBe('connection');
	});
});

describe('settingsQuery — a tab to its query string', () => {
	it('leaves the default out', () => {
		expect(settingsQuery('connection')).toBe('');
		expect(settingsQuery(null)).toBe('');
		expect(settingsQuery('nope')).toBe('');
	});

	it('names every other tab', () => {
		expect(settingsQuery('checks')).toBe('?tab=checks');
		expect(settingsQuery('runtime')).toBe('?tab=agent');
		expect(settingsQuery('agent')).toBe('?tab=agent');
		expect(settingsQuery('storage')).toBe('?tab=storage');
	});
});
