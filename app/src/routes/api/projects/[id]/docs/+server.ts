import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import fs from 'node:fs';
import path from 'node:path';
import { db } from '$lib/server/db';
import { getDirectAccess } from '$lib/server/access';

// One document inside the project folder, for the preview strip's tabs (workbench spec §10).
// Path-scoped: the request names a file RELATIVE to the project root; `..` escapes and absolute
// paths are refused, the size is capped, and direct mode must not be off. Text is returned
// as-is with a content type the renderer picks from the extension.

const MAX_BYTES = 512 * 1024;

function contentTypeFor(file: string): string {
	if (file.endsWith('.md') || file.endsWith('.markdown')) return 'text/markdown; charset=utf-8';
	if (file.endsWith('.html') || file.endsWith('.htm')) return 'text/html; charset=utf-8';
	if (file.endsWith('.json')) return 'application/json; charset=utf-8';
	return 'text/plain; charset=utf-8';
}

export const GET: RequestHandler = ({ params, url }) => {
	if (getDirectAccess() === 'off') {
		return json({ error: 'direct mode is off — enable it in Settings → Runtime' }, { status: 403 });
	}
	const relative = url.searchParams.get('path') ?? '';
	if (!relative || relative.includes('..') || path.isAbsolute(relative)) {
		return json({ error: 'a project-relative ?path is required (no .. escapes)' }, { status: 400 });
	}
	const project = db().prepare('SELECT path FROM projects WHERE id = ?').get(Number(params.id)) as
		| { path: string }
		| undefined;
	if (!project) return json({ error: 'no such project' }, { status: 404 });
	const root = path.resolve(project.path);
	const file = path.resolve(root, relative);
	if (!file.startsWith(root + path.sep)) {
		return json({ error: 'the path escapes the project folder' }, { status: 400 });
	}
	try {
		const stat = fs.statSync(file);
		if (!stat.isFile()) return json({ error: 'not a file' }, { status: 400 });
		if (stat.size > MAX_BYTES) return json({ error: 'file too large to preview (512 KB cap)' }, { status: 413 });
		const content = fs.readFileSync(file, 'utf8');
		return new Response(content, { headers: { 'content-type': contentTypeFor(file) } });
	} catch {
		return json({ error: 'the file does not exist (yet)' }, { status: 404 });
	}
};
