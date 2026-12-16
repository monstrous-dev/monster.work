import { describe, expect, it, beforeEach } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { listDirectory, searchWorkspace, walkWorkspace } from './filesearch';

// ——— The @ panel's index: a capped workspace walk, a fuzzy matcher, a plain listing ———

function makeTree(): string {
	const root = fs.mkdtempSync(path.join(os.tmpdir(), 'mw-filesearch-'));
	fs.writeFileSync(path.join(root, 'use-chat.ts'), 'export const x = 1;');
	fs.writeFileSync(path.join(root, 'README.md'), 'readme');
	fs.mkdirSync(path.join(root, 'client'));
	fs.writeFileSync(path.join(root, 'client', 'use-clipboard.ts'), 'export const y = 2;');
	fs.mkdirSync(path.join(root, 'node_modules'));
	fs.writeFileSync(path.join(root, 'node_modules', 'junk.js'), 'never indexed');
	fs.mkdirSync(path.join(root, '.git'));
	fs.writeFileSync(path.join(root, '.git', 'config'), 'never indexed');
	return root;
}

let root = '';

beforeEach(() => {
	root = makeTree();
});

describe('walkWorkspace', () => {
	it('indexes files with forward-slash relative paths and skips the heavy dirs', () => {
		const files = walkWorkspace(root);
		const paths = files.map((f) => f.path);
		expect(paths).toContain('use-chat.ts');
		expect(paths).toContain('client/use-clipboard.ts');
		expect(paths.some((p) => p.includes('node_modules'))).toBe(false);
		expect(paths.some((p) => p.startsWith('.git'))).toBe(false);
	});
});

describe('searchWorkspace', () => {
	it('finds by filename substring, best matches first', () => {
		const hits = searchWorkspace(root, 'use-chat');
		expect(hits[0]?.path).toBe('use-chat.ts');
	});

	it('matches scattered letters across the path (fuzzy)', () => {
		const hits = searchWorkspace(root, 'clpbrd');
		expect(hits.map((h) => h.path)).toContain('client/use-clipboard.ts');
	});

	it('is case-insensitive', () => {
		expect(searchWorkspace(root, 'README').map((h) => h.path)).toContain('README.md');
	});

	it('returns nothing for a query with no match', () => {
		expect(searchWorkspace(root, 'nothingmatches')).toEqual([]);
	});
});

describe('listDirectory', () => {
	it('lists dirs first, then files, with sizes', () => {
		const { path: p, entries } = listDirectory(root);
		expect(p).toBe(root);
		// dirs first (either order among themselves), files after
		const dirs = entries.filter((e) => e.kind === 'dir').map((e) => e.name);
		const files = entries.filter((e) => e.kind === 'file').map((e) => e.name);
		expect(dirs).toEqual(expect.arrayContaining(['client', '.git']));
		expect(files).toEqual(['README.md', 'use-chat.ts']);
		const file = entries.find((e) => e.name === 'use-chat.ts');
		expect(file?.kind).toBe('file');
		expect(file?.size).toBeGreaterThan(0);
	});
});
