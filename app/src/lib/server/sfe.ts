import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import { scanProject, writeSfeMap, readSfeMap, sfeMapPath, SFE_MAP_REL } from '$lib/sfe/scan.mjs';
import type { SfeAssignment, SfeMap, SfeNode, SfeRef, SfeSummary, SfeSource } from '$lib/types';

// ——— The SFE composition engine, server side ———
// The scanner itself (src/lib/sfe/scan.mjs) is plain ESM shared with the CLI. This module owns the
// project-folder file (.monster/sfe.json): reading, freshness, scanning on demand, and turning
// the map into a Surface · Core Feature · Entity assignment for a work item.

/** A map older than this is refreshed on the next touchpoint (intake, project registration, scan). */
export const SFE_FRESH_MS = 5 * 60_000;
/** The scan's own ceiling — the CLI's default too: "a few seconds", never a hang. */
export const SFE_SCAN_BUDGET_MS = 6000;

const SfeRefSchema = z.object({
	id: z.string().trim().min(1).max(240),
	name: z.string().trim().min(1).max(240)
});

export const SfeAssignmentSchema = z.object({
	surface: SfeRefSchema.nullable(),
	feature: SfeRefSchema.nullable(),
	entity: SfeRefSchema.nullable(),
	source: z.enum(['tool', 'grill', 'manual']),
	reason: z.string().max(500).nullable().optional(),
	assignedAt: z.string()
});

/** Read a project's current map file; null when absent/unreadable. Never throws. */
export function readSfeMapSafe(projectPath: string): SfeMap | null {
	if (!projectPath) return null;
	try {
		return readSfeMap(projectPath);
	} catch {
		return null;
	}
}

/** Parse the JSON stored in work_items.sfe; anything unreadable is null. */
export function parseSfeAssignment(raw: string | null | undefined): SfeAssignment | null {
	if (!raw) return null;
	try {
		const parsed = SfeAssignmentSchema.safeParse(JSON.parse(raw));
		if (!parsed.success) return null;
		return { ...parsed.data, reason: parsed.data.reason ?? null };
	} catch {
		return null;
	}
}

export function serializeSfeAssignment(assignment: SfeAssignment | null): string | null {
	return assignment ? JSON.stringify(assignment) : null;
}

/** The cheap read of a project's map: exists, when, how many of each, stale or fresh. Never throws. */
export function sfeSummary(projectPath: string, now: number = Date.now()): SfeSummary {
	const empty: SfeSummary = {
		exists: false,
		path: SFE_MAP_REL,
		generatedAt: null,
		surfaces: 0,
		features: 0,
		entities: 0,
		durationMs: null,
		stale: true
	};
	if (!projectPath) return empty;
	let mtimeMs = 0;
	try {
		mtimeMs = fs.statSync(sfeMapPath(projectPath)).mtimeMs;
	} catch {
		return empty;
	}
	const map = readSfeMap(projectPath);
	if (!map) return { ...empty, exists: true, stale: true };
	const generatedMs = Date.parse(map.generatedAt) || mtimeMs;
	const stale = now - generatedMs > SFE_FRESH_MS;
	return {
		exists: true,
		path: SFE_MAP_REL,
		generatedAt: map.generatedAt,
		surfaces: map.stats?.surfaces ?? countKind(map, 'surface'),
		features: map.stats?.features ?? countKind(map, 'feature'),
		entities: map.stats?.entities ?? countKind(map, 'entity'),
		durationMs: typeof map.durationMs === 'number' ? map.durationMs : null,
		stale
	};
}

function countKind(map: SfeMap, kind: SfeNode['kind']): number {
	return map.nodes.filter((n) => n.kind === kind).length;
}

export interface SfeScanResult {
	map: SfeMap;
	/** Absolute path of the written JSON. */
	file: string;
	scanned: boolean;
	durationMs: number;
}

/** Scan a project folder now and write `.monster/sfe.json` (atomic). Throws when the folder is missing. */
export function scanProjectSfe(projectPath: string, opts: { timeBudgetMs?: number } = {}): SfeScanResult {
	if (!projectPath) throw new Error('a project folder is required');
	const root = path.resolve(projectPath);
	if (!fs.existsSync(root) || !fs.statSync(root).isDirectory()) {
		throw new Error(`not a directory: ${root}`);
	}
	const map = scanProject(root, { timeBudgetMs: opts.timeBudgetMs ?? SFE_SCAN_BUDGET_MS });
	const file = writeSfeMap(root, map);
	return { map, file, scanned: true, durationMs: map.durationMs };
}

/**
 * Return a fresh map for the project, scanning only when there is none or it is older than the
 * freshness window (or `force`). A scan takes a few seconds at most, so on-demand is cheap.
 */
export function ensureSfeMap(
	projectPath: string,
	opts: { force?: boolean; staleMs?: number; timeBudgetMs?: number } = {}
): SfeScanResult {
	const root = path.resolve(projectPath);
	const existing = readSfeMap(root);
	if (!opts.force && existing) {
		const age = Date.now() - (Date.parse(existing.generatedAt) || 0);
		const limit = opts.staleMs ?? SFE_FRESH_MS;
		if (age <= limit) {
			return { map: existing, file: sfeMapPath(root), scanned: false, durationMs: 0 };
		}
	}
	return scanProjectSfe(root, opts.timeBudgetMs ? { timeBudgetMs: opts.timeBudgetMs } : {});
}

/** One-line summary for prompts and lists: "8 surfaces · 12 core features · 10 entities". */
export function sfeCountsLine(map: SfeMap | null | undefined): string {
	if (!map) return 'no composition map';
	const s = map.stats ?? {
		surfaces: countKind(map, 'surface'),
		features: countKind(map, 'feature'),
		entities: countKind(map, 'entity')
	};
	return `${s.surfaces} surface${s.surfaces === 1 ? '' : 's'} · ${s.features} core feature${s.features === 1 ? '' : 's'} · ${s.entities} entit${s.entities === 1 ? 'y' : 'ies'}`;
}

/**
 * The map as context text for pi sessions (grilling, classification, the Chief, an item's chat):
 * grouped names, with evidence paths — compact enough to ride every prompt.
 */
export function sfeContextText(map: SfeMap | null | undefined, limitPerKind = 40): string {
	if (!map || map.nodes.length === 0) return '';
	const lines: string[] = [];
	lines.push(`Project composition map (${SFE_MAP_REL}, scanned ${map.generatedAt}; ${sfeCountsLine(map)}):`);
	for (const [kind, label] of [
		['surface', 'Surfaces'],
		['feature', 'Core features'],
		['entity', 'Entities']
	] as const) {
		const nodes = map.nodes.filter((n) => n.kind === kind).slice(0, limitPerKind);
		if (nodes.length === 0) continue;
		lines.push(
			`${label}: ${nodes.map((n) => n.name).join(', ')}${map.nodes.filter((n) => n.kind === kind).length > limitPerKind ? ', …' : ''}`
		);
	}
	return lines.join('\n');
}

// ——— Assignment: pick the Surface · Core Feature · Entity a work item belongs to ———

const STOPWORDS = new Set([
	'a',
	'an',
	'and',
	'are',
	'as',
	'at',
	'be',
	'but',
	'by',
	'can',
	'do',
	'does',
	'for',
	'from',
	'has',
	'have',
	'in',
	'into',
	'is',
	'it',
	'its',
	'make',
	'more',
	'not',
	'of',
	'on',
	'or',
	'should',
	'so',
	'that',
	'the',
	'their',
	'them',
	'then',
	'there',
	'these',
	'this',
	'to',
	'when',
	'where',
	'which',
	'while',
	'with',
	'without',
	'work',
	'item',
	'items',
	'new',
	'add',
	'fix',
	'change',
	'update',
	'use',
	'using',
	'all',
	'any',
	'one',
	'two',
	'via',
	'per',
	'out'
]);

function tokenize(text: string): string[] {
	return text
		.toLowerCase()
		.replace(/([a-z])([A-Z])/g, '$1 $2')
		.split(/[^a-z0-9]+/)
		.filter((t) => t.length >= 2 && !STOPWORDS.has(t));
}

function nodeTokens(node: SfeNode): string[] {
	const nameTokens = tokenize(node.name);
	// split "Work items" and "WorkItem" into the same token shapes
	const extra = node.name
		.replace(/([a-z])([A-Z])/g, '$1 $2')
		.toLowerCase()
		.split(/[^a-z0-9]+/)
		.map((t) => t.replace(/s$/, ''))
		.filter(Boolean);
	return [...new Set([...nameTokens, ...extra])];
}

function scoreNode(node: SfeNode, tokens: Set<string>, lowerText: string): { score: number; matched: string[] } {
	let score = 0;
	const matched: string[] = [];
	const nTokens = nodeTokens(node);
	const nameLower = node.name.toLowerCase();
	if (nameLower.length >= 3 && lowerText.includes(nameLower)) {
		score += 12;
		matched.push(node.name);
	}
	for (const t of tokens) {
		if (nTokens.includes(t)) {
			score += 4;
			if (!matched.includes(t)) matched.push(t);
		} else if (t.length >= 4 && nTokens.some((n) => n.length >= 4 && (n.startsWith(t) || t.startsWith(n)))) {
			score += 2;
			if (!matched.includes(t)) matched.push(t);
		}
	}
	const summaryTokens = tokenize(node.summary || '');
	let summaryHits = 0;
	for (const t of tokens) if (summaryTokens.includes(t)) summaryHits++;
	if (summaryHits > 0) {
		score += Math.min(3, summaryHits);
	}
	// Evidence path words are a weak signal, never a driver.
	for (const p of node.paths || []) {
		const pathTokens = tokenize(p);
		let hits = 0;
		for (const t of tokens) if (t.length >= 4 && pathTokens.includes(t)) hits++;
		if (hits > 0) score += Math.min(2, hits) * 0.5;
	}
	return { score, matched };
}

function refOf(node: SfeNode | undefined): SfeRef | null {
	return node ? { id: node.id, name: node.name } : null;
}

function pickBest(nodes: SfeNode[], scores: Map<string, number>, preferred?: Set<string>): SfeNode | null {
	if (nodes.length === 0) return null;
	const rank = (n: SfeNode) => (scores.get(n.id) ?? 0) + (preferred?.has(n.id) ? 5 : 0);
	return [...nodes].sort((a, b) => {
		const d = rank(b) - rank(a);
		if (Math.abs(d) > 1e-9) return d;
		return a.name.localeCompare(b.name);
	})[0]!;
}

/**
 * Assign a work item's Surface · Core Feature · Entity from the project's map. Always yields an
 * assignment (the best-scoring nodes; the first of each kind when nothing overlaps) so the tool,
 * when enabled, can honour "always assign". Pure and deterministic.
 */
export function assignSfeFromMap(
	map: SfeMap | null | undefined,
	input: { title?: string | null; spec?: string | null }
): SfeAssignment {
	const assignedAt = new Date().toISOString();
	if (!map || map.nodes.length === 0) {
		return { surface: null, feature: null, entity: null, source: 'tool', reason: 'empty composition map', assignedAt };
	}
	const text = `${input.title ?? ''}\n${input.spec ?? ''}`.trim();
	const tokens = new Set(tokenize(text));
	const lowerText = text.toLowerCase();

	const surfaces = map.nodes.filter((n) => n.kind === 'surface');
	const features = map.nodes.filter((n) => n.kind === 'feature');
	const entities = map.nodes.filter((n) => n.kind === 'entity');

	const scores = new Map<string, number>();
	const matchedBy = new Map<string, string[]>();
	for (const n of map.nodes) {
		const r = scoreNode(n, tokens, lowerText);
		scores.set(n.id, r.score);
		matchedBy.set(n.id, r.matched);
	}

	const links = map.links ?? [];
	const linkedFrom = (fromId: string, kind: SfeMap['links'][number]['kind']): Set<string> =>
		new Set(links.filter((l) => l.from === fromId && l.kind === kind).map((l) => l.to));
	// 1) Feature: direct score, plus a small boost from matching surfaces/entities it is linked to.
	const featureBoost = new Map<string, number>();
	for (const f of features) {
		let boost = 0;
		// A named capability module is a more specific match than a broad route-area feature.
		if (f.summary.startsWith('Module ')) boost += 1;
		for (const sid of linkedFrom(f.id, 'spans')) boost += (scores.get(sid) ?? 0) * 0.5;
		for (const eid of linkedFrom(f.id, 'builds-on')) boost += (scores.get(eid) ?? 0) * 0.5;
		featureBoost.set(f.id, boost);
	}
	const feature = pickBest(
		features,
		new Map(features.map((f) => [f.id, (scores.get(f.id) ?? 0) + (featureBoost.get(f.id) ?? 0)]))
	);

	// 2) Surface: direct score, boosted by the surfaces of the chosen feature and by matching entities.
	const preferredSurfaces = new Set<string>();
	if (feature) {
		for (const sid of linkedFrom(feature.id, 'spans')) preferredSurfaces.add(sid);
	}
	const surface = pickBest(surfaces, scores, preferredSurfaces);

	// 3) Entity: direct score, boosted by entities the chosen feature builds on or surface exposes,
	//    and by matching features that link to it.
	const preferredEntities = new Set<string>();
	if (feature) for (const eid of linkedFrom(feature.id, 'builds-on')) preferredEntities.add(eid);
	if (surface) for (const eid of linkedFrom(surface.id, 'exposes')) preferredEntities.add(eid);
	const entity = pickBest(entities, scores, preferredEntities);

	const matched = uniqueMatches([
		...(feature ? (matchedBy.get(feature.id) ?? []) : []),
		...(surface ? (matchedBy.get(surface.id) ?? []) : []),
		...(entity ? (matchedBy.get(entity.id) ?? []) : [])
	]);
	const anyScore = [feature, surface, entity].some((n) => n && (scores.get(n.id) ?? 0) > 0);
	const reason = anyScore
		? `Matched against the project map${matched.length ? `: ${matched.slice(0, 6).join(', ')}` : ''}`
		: 'No keyword overlap — assigned the first nodes of each kind';

	return {
		surface: refOf(surface ?? undefined),
		feature: refOf(feature ?? undefined),
		entity: refOf(entity ?? undefined),
		source: 'tool',
		reason,
		assignedAt
	};
}

function uniqueMatches(list: string[]): string[] {
	return [...new Set(list.filter(Boolean))];
}

export interface SfeAssignResult {
	assignment: SfeAssignment;
	map: SfeMap;
	scanned: boolean;
	durationMs: number;
}

/** Ensure a fresh map for the project and assign the triple to the given work text. */
export function assignSfeForProject(
	projectPath: string,
	input: { title?: string | null; spec?: string | null },
	opts: { force?: boolean; staleMs?: number; timeBudgetMs?: number } = {}
): SfeAssignResult {
	const ensured = ensureSfeMap(projectPath, opts);
	return {
		assignment: assignSfeFromMap(ensured.map, input),
		map: ensured.map,
		scanned: ensured.scanned,
		durationMs: ensured.durationMs
	};
}

/** The readable label for an assignment, e.g. "Inbox › Intake › Work item". */
export function describeSfe(assignment: SfeAssignment | null | undefined): string {
	if (!assignment) return '';
	return [assignment.surface?.name, assignment.feature?.name, assignment.entity?.name].filter(Boolean).join(' › ');
}

/** Resolve free-text SFE fields (the disabled-tool form / grilling answers) into refs, using the map when present. */
export function manualSfeAssignment(
	projectPath: string | null | undefined,
	input: { surface?: string | null; feature?: string | null; entity?: string | null },
	source: SfeSource = 'manual'
): SfeAssignment | null {
	const clean = (v: string | null | undefined): string => (typeof v === 'string' ? v.trim() : '');
	const raw = { surface: clean(input.surface), feature: clean(input.feature), entity: clean(input.entity) };
	if (!raw.surface && !raw.feature && !raw.entity) return null;
	const map = projectPath ? readSfeMap(projectPath) : null;
	const resolve = (kind: SfeNode['kind'], value: string): SfeRef | null => {
		if (!value) return null;
		const candidates = map?.nodes.filter((n) => n.kind === kind) ?? [];
		const hit = candidates.find(
			(n) => n.id.toLowerCase() === value.toLowerCase() || n.name.toLowerCase() === value.toLowerCase()
		);
		if (hit) return { id: hit.id, name: hit.name };
		const id = `${kind}:${
			value
				.toLowerCase()
				.replace(/[^a-z0-9]+/g, '-')
				.replace(/^-+|-+$/g, '') || 'manual'
		}`;
		return { id, name: value.slice(0, 240) };
	};
	return {
		surface: resolve('surface', raw.surface),
		feature: resolve('feature', raw.feature),
		entity: resolve('entity', raw.entity),
		source,
		reason: 'Entered by hand (SFE tool off)',
		assignedAt: new Date().toISOString()
	};
}
