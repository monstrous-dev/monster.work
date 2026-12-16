import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { expandAttachments, hasAttachments, promptWithAttachments, toPromptImages } from './attachments';

// ——— Attachments: pasted images, pasted text files and @-picked files become prompt context ———
// The <file> block convention is pi's own (the CLI file-processor): the model already reads it.

function makeTree(): string {
	const root = fs.mkdtempSync(path.join(os.tmpdir(), 'mw-attachments-'));
	fs.writeFileSync(path.join(root, 'notes.md'), '# Notes\nhello from the workspace');
	fs.writeFileSync(path.join(root, 'shot.png'), Buffer.from('89504e47', 'hex')); // a png magic header
	fs.writeFileSync(path.join(root, 'blob.exe'), Buffer.from([0x4d, 0x5a, 0x00, 0x01])); // MZ binary
	fs.mkdirSync(path.join(root, 'nested'));
	fs.writeFileSync(path.join(root, 'nested', 'deep.ts'), 'export const deep = true;');
	return root;
}

describe('hasAttachments', () => {
	it('is false for nothing and true for any of the three sources', () => {
		expect(hasAttachments(undefined)).toBe(false);
		expect(hasAttachments({})).toBe(false);
		expect(hasAttachments({ files: ['a.ts'] })).toBe(true);
		expect(hasAttachments({ images: [{ data: 'aGVsbG8=', mimeType: 'image/png' }] })).toBe(true);
		expect(hasAttachments({ pasted: [{ name: 'x.txt', content: 'hi' }] })).toBe(true);
	});
});

describe('expandAttachments', () => {
	it('inlines a workspace-relative file as a <file> block and keeps the words separate', () => {
		const root = makeTree();
		try {
			const out = expandAttachments({ files: ['notes.md'] }, root);
			expect(out.text).toContain('<file name=');
			expect(out.text).toContain('hello from the workspace');
			expect(out.images).toEqual([]);
			expect(out.display).toBe(' [attached: notes.md]');
			const prompt = promptWithAttachments('fix this', out);
			expect(prompt.startsWith('<file name=')).toBe(true);
			expect(prompt.endsWith('fix this')).toBe(true);
		} finally {
			fs.rmSync(root, { recursive: true, force: true });
		}
	});

	it('picks up an image file from disk as a prompt image, not a text block', () => {
		const root = makeTree();
		try {
			const out = expandAttachments({ files: ['shot.png'] }, root);
			expect(out.images).toEqual([{ type: 'image', data: Buffer.from('89504e47', 'hex').toString('base64'), mimeType: 'image/png' }]);
			expect(out.text).toBe('');
		} finally {
			fs.rmSync(root, { recursive: true, force: true });
		}
	});

	it('refuses a relative pick that escapes the root, and unknown files, without throwing', () => {
		const root = makeTree();
		try {
			const out = expandAttachments({ files: ['..\\outside.txt', 'missing.txt'] }, root);
			expect(out.text).toContain('[not attached');
			expect(out.display).toContain('refused');
		} finally {
			fs.rmSync(root, { recursive: true, force: true });
		}
	});

	it('refuses binaries and directories by name', () => {
		const root = makeTree();
		try {
			const out = expandAttachments({ files: ['blob.exe', 'nested'] }, root);
			expect(out.text).toContain('[not attached');
			expect(out.images).toEqual([]);
			expect(out.display).toContain('refused');
		} finally {
			fs.rmSync(root, { recursive: true, force: true });
		}
	});

	it('takes an absolute pick outside the workspace (the explorer wanders)', () => {
		const root = makeTree();
		const outside = path.join(path.dirname(root), 'outside-workspace.txt');
		fs.writeFileSync(outside, 'outside content');
		try {
			const out = expandAttachments({ files: [outside] }, root);
			expect(out.text).toContain('outside content');
			expect(out.display).toBe(' [attached: outside-workspace.txt]');
		} finally {
			fs.rmSync(root, { recursive: true, force: true });
			fs.rmSync(outside, { force: true });
		}
	});

	it('wraps pasted clipboard text the same way, without a root', () => {
		const out = expandAttachments({ pasted: [{ name: 'pasted log.txt', content: 'line one\nline two' }] }, undefined);
		expect(out.text).toContain('<file name="pasted log.txt">');
		expect(out.text).toContain('line one');
		expect(out.display).toBe(' [attached: pasted log.txt]');
	});

	it('passes client images through tagged for pi', () => {
		const out = expandAttachments({ images: [{ data: 'aGVsbG8=', mimeType: 'image/png' }] }, undefined);
		expect(out.images).toEqual([{ type: 'image', data: 'aGVsbG8=', mimeType: 'image/png' }]);
	});

	it('promptWithAttachments is the bare words when nothing is attached', () => {
		expect(promptWithAttachments('just words', expandAttachments(undefined, undefined))).toBe('just words');
		expect(toPromptImages(undefined)).toEqual([]);
	});
});
