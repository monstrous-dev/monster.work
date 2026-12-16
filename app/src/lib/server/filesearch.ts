import fs from 'node:fs';
import path from 'node:path';

// ——— the @ panel's file index: a cached shallow walk of a workspace + a fuzzy matcher ———
// The walk is depth- and count-capped, skips the heavy directories, and is cached per root for
// a few seconds (typing fires a search per keystroke — the walk must not). Search matches
// path subsequence: "usecha" finds src/lib/client/use-chat.ts; substrings score best.

export interface FileHit {
	/** Path relative to the searched root, with forward slashes. */
	path: string;
	name: string;
	dir: string;
}

export interface DirEntry {
	name: string;
	kind: 'dir' | 'file';
	size: number | null;
}

const SKIP_DIRS = new Set([
	'.git', 'node_modules', '.svelte-kit', 'dist', 'build', 'out', 'target', 'coverage',
	'__pycache__', '.next', '.venv', 'venv', '.idea', '.vscode', 'vendor', '.turbo', '.cache'
]);
const MAX_FILES = 8000;
const MAX_DEPTH = 12;
const WALK_BUDGET_MS = 1500;
const CACHE_TTL_MS = 10_000;

interface WalkCache {
	root: string;
	builtAt: number;
	files: FileHit[];
}

let cache: WalkCache | null = null;

/** A workspace-relative path list of every (capped) file under root. */
export function walkWorkspace(root: string): FileHit[] {
	const now = Date.now();
	if (cache && cache.root === root && now - cache.builtAt < CACHE_TTL_MS) return cache.files;
	const started = now;
	const files: FileHit[] = [];
	const stack: Array<{ abs: string; rel: string; depth: number }> = [{ abs: root, rel: '', depth: 0 }];
	while (stack.length > 0 && files.length < MAX_FILES && Date.now() - started < WALK_BUDGET_MS) {
		const { abs, rel, depth } = stack.pop() as { abs: string; rel: string; depth: number };
		let entries: fs.Dirent[];
		try {
			entries = fs.readdirSync(abs, { withFileTypes: true });
		} catch {
			continue; // unreadable dir — the walk moves on
		}
		for (const e of entries) {
			if (files.length >= MAX_FILES) break;
			if (e.isDirectory()) {
				if (SKIP_DIRS.has(e.name) || depth >= MAX_DEPTH) continue;
				stack.push({ abs: path.join(abs, e.name), rel: rel ? `${rel}/${e.name}` : e.name, depth: depth + 1 });
			} else if (e.isFile()) {
				files.push({ path: rel ? `${rel}/${e.name}` : e.name, name: e.name, dir: rel });
			}
		}
	}
	cache = { root, builtAt: now, files };
	return files;
}

export function invalidateWalk(): void {
	cache = null;
}

/** Higher is better. Substring beats consecutive subsequence beats scattered subsequence. */
function fuzzyScore(pathLower: string, nameLower: string, queryLower: string): number {
	const direct = nameLower.indexOf(queryLower);
	if (direct >= 0) return 1000 - direct + (nameLower.length === queryLower.length ? 200 : 0);
	const pathMatch = pathLower.indexOf(queryLower);
	if (pathMatch >= 0) return 700 - pathMatch;
	// subsequence over the whole path; consecutive runs score higher than scattered letters
	let score = 0;
	let streak = 0;
	let pi = 0;
	for (const ch of queryLower) {
		const found = pathLower.indexOf(ch, pi);
		if (found < 0) return 0;
		streak = found === pi ? streak + 1 : 1;
		score += 2 + streak;
		pi = found + 1;
	}
	return score;
}

export function searchWorkspace(root: string, query: string, limit = 50): FileHit[] {
	const all = walkWorkspace(root);
	const q = query.trim().toLowerCase();
	if (!q) {
		// no query yet: recent-ish first — shallow files before deep ones
		return all.slice(0, limit).sort((a, b) => a.path.split('/').length - b.path.split('/').length).slice(0, limit);
	}
	const scored: Array<{ hit: FileHit; score: number }> = [];
	for (const hit of all) {
		const s = fuzzyScore(hit.path.toLowerCase(), hit.name.toLowerCase(), q);
		if (s > 0) scored.push({ hit, score: s });
	}
	scored.sort((a, b) => b.score - a.score || a.hit.path.length - b.hit.path.length);
	return scored.slice(0, limit).map((s) => s.hit);
}

/** One directory listing for the explorer: entries first-class, unreadable marked by null size. */
export function listDirectory(dir: string): { path: string; entries: DirEntry[] } {
	const entries: DirEntry[] = [];
	for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
		if (e.isDirectory()) {
			entries.push({ name: e.name, kind: 'dir', size: null });
		} else if (e.isFile()) {
			let size: number | null = null;
			try {
				size = fs.statSync(path.join(dir, e.name)).size;
			} catch {
				/* size is decorative */
			}
			entries.push({ name: e.name, kind: 'file', size });
		}
	}
	entries.sort((a, b) =>
		a.kind === b.kind ? a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }) : a.kind === 'dir' ? -1 : 1
	);
	return { path: dir, entries };
}
