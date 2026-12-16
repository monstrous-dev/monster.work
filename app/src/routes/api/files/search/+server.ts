import fs from 'node:fs';
import path from 'node:path';
import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { invalidateWalk, searchWorkspace } from '$lib/server/filesearch';

// The @ panel's workspace search: ?root=<abs dir>&q=<query> → up to 50 fuzzy-matched files,
// each as { path (root-relative), abs (for the payload), name, dir }. The root must be an
// existing directory — the panel never sends anything else, and the walk skips the heavy dirs.

export const GET: RequestHandler = ({ url }) => {
	const root = url.searchParams.get('root') ?? '';
	const q = url.searchParams.get('q') ?? '';
	if (!path.isAbsolute(root)) return json({ error: 'root must be an absolute directory path' }, { status: 400 });
	if (root.length > 1024) return json({ error: 'root path too long' }, { status: 400 });
	let stat: fs.Stats;
	try {
		stat = fs.statSync(root);
	} catch {
		return json({ error: 'root does not exist' }, { status: 404 });
	}
	if (!stat.isDirectory()) return json({ error: 'root is not a directory' }, { status: 400 });
	if (q.length > 256) return json({ error: 'q too long' }, { status: 400 });
	const hits = searchWorkspace(root, q).map((h) => ({
		...h,
		abs: path.join(root, h.path)
	}));
	return json({ root, hits });
};

export const DELETE: RequestHandler = () => {
	// the walk cache is stale after big file operations — the file explorer drops it on close
	invalidateWalk();
	return json({ ok: true });
};
