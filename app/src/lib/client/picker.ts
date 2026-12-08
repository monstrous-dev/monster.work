// ——— The project picker's filter (the workbench spec §11.1) ———
// Pure, so the popover stays thin and the rule is testable: the most recent projects first,
// filtered by a search-ahead query, capped at ten.

import type { ProjectWithInsights } from '$lib/types';

/** How many chips the picker shows. */
export const PICKER_LIMIT = 10;

/** Most recent first — a project's last activity (any item/run touching it), newest wins. */
export function byRecency(a: ProjectWithInsights, b: ProjectWithInsights): number {
	const ta = a.lastActivity ? Date.parse(a.lastActivity) : 0;
	const tb = b.lastActivity ? Date.parse(b.lastActivity) : 0;
	if (ta !== tb) return tb - ta;
	return a.name.localeCompare(b.name);
}

/** Case-insensitive substring match on name and path. */
export function matchesQuery(name: string, path: string, query: string): boolean {
	const q = query.trim().toLowerCase();
	if (!q) return true;
	return name.toLowerCase().includes(q) || path.toLowerCase().includes(q);
}

/**
 * The picker's list: the query's matches, most recent first, at most {@link PICKER_LIMIT}.
 */
export function pickerProjects(projects: ProjectWithInsights[], query: string, limit = PICKER_LIMIT): ProjectWithInsights[] {
	return [...projects].filter((p) => matchesQuery(p.name, p.path, query)).sort(byRecency).slice(0, limit);
}

/** A folder path's own name — what a newly picked folder suggests as the project's name. */
export function folderName(path: string): string {
	return path.split(/[\\/]/).filter(Boolean).pop() ?? '';
}
