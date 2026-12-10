import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { browseFolders, browseStartDir } from './folder-browse';

// ——— The in-app folder browser (2026-12-10) ———
// Browse… used to shell out to the OS dialog through PowerShell: 4 s of cold start before the
// window even began (10 s end to end). The replacement lists folders over HTTP so the browser
// paints instantly. These tests pin the listing: folders only, sorted, with a parent and crumbs.

function tmpTree(): string {
	const root = fs.mkdtempSync(path.join(os.tmpdir(), 'fb-'));
	fs.mkdirSync(path.join(root, 'beta'));
	fs.mkdirSync(path.join(root, 'Alpha'));
	fs.mkdirSync(path.join(root, 'gamma', 'nested'), { recursive: true });
	fs.writeFileSync(path.join(root, 'a-file.txt'), 'not a folder');
	return root;
}

describe('browseFolders', () => {
	it('lists folders only, case-insensitively sorted, each with its absolute path', () => {
		const root = tmpTree();
		const out = browseFolders(root);
		expect(out.ok).toBe(true);
		if (!out.ok) return;
		expect(out.listing.entries.map((e) => e.name)).toEqual(['Alpha', 'beta', 'gamma']);
		expect(out.listing.entries[0].path).toBe(path.join(root, 'Alpha'));
		// the file never appears
		expect(out.listing.entries.some((e) => e.name === 'a-file.txt')).toBe(false);
		fs.rmSync(root, { recursive: true, force: true });
	});

	it('carries a parent and clickable crumbs for a nested folder', () => {
		const root = tmpTree();
		const out = browseFolders(path.join(root, 'gamma'));
		expect(out.ok).toBe(true);
		if (!out.ok) return;
		expect(out.listing.parent).toBe(root);
		expect(out.listing.crumbs.at(-1)?.label).toBe('gamma');
		expect(out.listing.crumbs.at(-1)?.path).toBe(path.join(root, 'gamma'));
		fs.rmSync(root, { recursive: true, force: true });
	});

	it('an empty folder is a valid listing, not an error', () => {
		const root = tmpTree();
		const out = browseFolders(path.join(root, 'beta'));
		expect(out.ok).toBe(true);
		if (!out.ok) return;
		expect(out.listing.entries).toEqual([]);
		fs.rmSync(root, { recursive: true, force: true });
	});

	it('a missing folder is a 404 with the path in the message', () => {
		const out = browseFolders(path.join(os.tmpdir(), 'definitely-not-here-928374'));
		expect(out).toMatchObject({ ok: false, status: 404 });
		if (!out.ok) expect(out.error).toContain('definitely-not-here-928374');
	});

	it('a file is a 400 — the picker only walks folders', () => {
		const root = tmpTree();
		const out = browseFolders(path.join(root, 'a-file.txt'));
		expect(out).toMatchObject({ ok: false, status: 400 });
		fs.rmSync(root, { recursive: true, force: true });
	});

	it('an empty path is the synthetic root on Windows (drives) and the start folder elsewhere', () => {
		const out = browseFolders('', process.platform, os.tmpdir());
		expect(out.ok).toBe(true);
		if (!out.ok) return;
		if (process.platform === 'win32') {
			// the one place with no parent: the drive list
			expect(out.listing.isRoot).toBe(true);
			expect(out.listing.parent).toBeNull();
			expect(out.listing.entries.every((e) => /^[A-Z]:\\$/.test(e.path))).toBe(true);
		} else {
			expect(out.listing.path).toBe(path.resolve(os.tmpdir()));
		}
	});

	it('a bare drive path lists that drive', () => {
		if (process.platform !== 'win32') return;
		const out = browseFolders('C:\\');
		expect(out.ok).toBe(true);
		if (out.ok) expect(out.listing.path).toBe('C:\\');
	});
});

describe('browseStartDir', () => {
	it('always names an existing directory', () => {
		const dir = browseStartDir();
		expect(fs.statSync(dir).isDirectory()).toBe(true);
	});
});
