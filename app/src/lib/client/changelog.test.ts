import { describe, expect, it } from 'vitest';
import { parseChangelog, releaseKind, CHANGELOG } from './changelog';

// ——— The changelog parser (2026-12-10) ———
// Settings → Changelog renders app/CHANGELOG.md. The parser must be strict about what a version
// is (the bracketed heading), honest about release kinds (derived from semver distance, never
// hand-written), and forgiving about the rest (a stray bullet outside a group still lands).

describe('releaseKind', () => {
	it('the first release is the initial one', () => {
		expect(releaseKind('0.1.0', null)).toBe('initial');
	});

	it('which digit moved decides the badge', () => {
		expect(releaseKind('1.0.0', '0.9.4')).toBe('major');
		expect(releaseKind('0.5.0', '0.4.9')).toBe('minor');
		expect(releaseKind('0.4.1', '0.4.0')).toBe('patch');
	});

	it('an unparseable version (Unreleased) gets no badge', () => {
		expect(releaseKind('Unreleased', '0.4.0')).toBeNull();
		expect(releaseKind('0.5.0', 'Unreleased')).toBeNull();
	});
});

describe('parseChangelog', () => {
	it('reads versions, dates and groups out of Keep-a-Changelog markdown', () => {
		const md = [
			'# Changelog',
			'',
			'intro text that must be ignored',
			'',
			'## [0.2.0] - 2026-12-09',
			'',
			'### Added',
			'- **Runs at once**: cap concurrent runs',
			'- Second item with `code`',
			'',
			'### Fixed',
			'- The ghost dialog',
			'',
			'## [0.1.0] - 2026-12-03',
			'',
			'### Added',
			'- The product'
		].join('\n');
		const entries = parseChangelog(md);
		expect(entries).toHaveLength(2);
		expect(entries[0].version).toBe('0.2.0');
		expect(entries[0].date).toBe('2026-12-09');
		expect(entries[0].sections.map((s) => s.label)).toEqual(['Added', 'Fixed']);
		expect(entries[0].sections[0].items[0]).toContain('<strong>Runs at once</strong>');
		expect(entries[0].sections[0].items[1]).toContain('<code>code</code>');
		// kinds come from semver distance to the previous release
		expect(entries[0].kind).toBe('minor');
		expect(entries[1].kind).toBe('initial');
	});

	it('a bullet before any ### group lands under Changed instead of being lost', () => {
		const md = ['## [0.3.0] - 2026-12-10', '- a stray line'].join('\n');
		const entries = parseChangelog(md);
		expect(entries[0].sections).toEqual([{ label: 'Changed', items: ['a stray line'] }]);
	});

	it('escapes HTML before applying the two inline marks', () => {
		const md = ['## [1.0.0] - 2026-01-01', '- <script>alert(1)</script> **bold**'].join('\n');
		const entries = parseChangelog(md);
		expect(entries[0].sections[0].items[0]).toContain('&lt;script&gt;');
		expect(entries[0].sections[0].items[0]).not.toContain('<script>');
		expect(entries[0].sections[0].items[0]).toContain('<strong>bold</strong>');
	});
});

describe('CHANGELOG (the real file)', () => {
	it('has the shipped versions, newest first, every one with at least one section', () => {
		expect(CHANGELOG.map((e) => e.version)).toEqual([
			'0.16.2',
			'0.16.1',
			'0.16.0',
			'0.15.1',
			'0.15.0',
			'0.14.3',
			'0.14.2',
			'0.14.1',
			'0.14.0',
			'0.13.1',
			'0.13.0',
			'0.12.0',
			'0.11.2',
			'0.11.1',
			'0.11.0',
			'0.10.1',
			'0.10.0',
			'0.9.7',
			'0.9.6',
			'0.9.5',
			'0.9.4',
			'0.9.3',
			'0.9.2',
			'0.9.1',
			'0.9.0',
			'0.8.0',
			'0.7.3',
			'0.7.2',
			'0.7.1',
			'0.7.0',
			'0.6.6',
			'0.6.5',
			'0.6.4',
			'0.6.3',
			'0.6.2',
			'0.6.1',
			'0.6.0',
			'0.5.0',
			'0.4.0',
			'0.3.0',
			'0.2.0',
			'0.1.0'
		]);
		expect(CHANGELOG.every((e) => e.sections.length > 0 && e.sections.every((s) => s.items.length > 0))).toBe(true);
		expect(CHANGELOG.every((e) => e.kind !== null)).toBe(true);
	});
});
