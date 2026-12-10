// ——— The changelog (2026-12-10) ———
// app/CHANGELOG.md is the one source: what shipped, per semver version, grouped under
// Added / Changed / Fixed. This module reads it raw (vite bakes it into both the server and the
// static SPA bundles — no fetch, works offline) and parses it into typed entries for the
// Settings → Changelog tab. Release kind (Major/Minor/Patch) is not written down anywhere —
// it is derived from the semver distance to the previous release, so a version's badge can
// never contradict its number.

import raw from '../../../CHANGELOG.md?raw';

export type ReleaseKind = 'major' | 'minor' | 'patch' | 'initial' | null;

export interface ChangelogSection {
	/** The Keep-a-Changelog group: Added, Changed, Fixed, … as written. */
	label: string;
	items: string[];
}

export interface ChangelogEntry {
	version: string;
	date: string;
	kind: ReleaseKind;
	sections: ChangelogSection[];
}

const HEADING = /^##\s+\[(.+?)\]\s+[-–—]\s+(\d{4}-\d{2}-\d{2})\s*$/;
const GROUP = /^###\s+(.+?)\s*$/;
const ITEM = /^[-*]\s+/;

/** Escape HTML, then allow exactly two inline marks: **bold** and `code`. The file is ours, but
 *  the escaping happens first anyway — the tab renders with {@html}. */
function inline(text: string): string {
	const escaped = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
	return escaped.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/`([^`]+)`/g, '<code>$1</code>');
}

function semver(v: string): [number, number, number] | null {
	const m = /^(\d+)\.(\d+)\.(\d+)$/.exec(v.trim());
	return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
}

/** The semver distance from the previous release: which digit moved. The first release is
 *  `initial`; anything unparseable (e.g. "Unreleased") gets null — no badge. */
export function releaseKind(version: string, previous: string | null): ReleaseKind {
	const cur = semver(version);
	if (!cur) return null;
	if (!previous) return 'initial';
	const prev = semver(previous);
	if (!prev) return null;
	if (cur[0] !== prev[0]) return 'major';
	if (cur[1] !== prev[1]) return 'minor';
	if (cur[2] !== prev[2]) return 'patch';
	return null;
}

/** Parse Keep-a-Changelog markdown: `## [x.y.z] - date` with `### Group` sections of `- ` items.
 *  Entries keep file order (newest first); the parser does not re-sort — the file is the truth. */
export function parseChangelog(md: string): ChangelogEntry[] {
	const entries: ChangelogEntry[] = [];
	let current: ChangelogEntry | null = null;
	let group: ChangelogSection | null = null;

	const closeGroup = () => {
		group = null;
	};
	const closeEntry = () => {
		if (current) entries.push(current);
		current = null;
		closeGroup();
	};

	for (const lineRaw of md.split(/\r?\n/)) {
		const line = lineRaw.trimEnd();
		const heading = HEADING.exec(line);
		if (heading) {
			closeEntry();
			current = { version: heading[1], date: heading[2], kind: null, sections: [] };
			continue;
		}
		const g = GROUP.exec(line);
		if (g && current) {
			group = { label: g[1], items: [] };
			current.sections.push(group);
			continue;
		}
		if (ITEM.test(line) && current) {
			if (!group) {
				group = { label: 'Changed', items: [] };
				current.sections.push(group);
			}
			group.items.push(inline(line.replace(ITEM, '').trim()));
		}
	}
	closeEntry();

	return entries.map((e, i) => ({ ...e, kind: releaseKind(e.version, entries[i + 1]?.version ?? null) }));
}

/** The parsed changelog, ready to render. */
export const CHANGELOG: ChangelogEntry[] = parseChangelog(raw);
