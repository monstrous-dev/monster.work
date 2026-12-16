import fs from 'node:fs';
import path from 'node:path';
import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { invalidateWalk, listDirectory, type DirEntry } from '$lib/server/filesearch';

// The @ panel's file explorer: ?path=<abs dir> → its entries, dirs first. The local server is
// the person's own machine (same posture as the folder picker): any directory may be listed —
// the explorer's "move outside the workspace" is a deliberate act on a loopback app. A missing
// or file path answers 400; an unreadable dir answers an empty entry list, not an error.

export const GET: RequestHandler = ({ url }) => {
	const dir = url.searchParams.get('path') ?? '';
	if (!path.isAbsolute(dir) || dir.length > 1024) {
		return json({ error: 'path must be an absolute directory path' }, { status: 400 });
	}
	try {
		const stat = fs.statSync(dir);
		if (!stat.isDirectory()) return json({ error: 'path is not a directory' }, { status: 400 });
	} catch {
		return json({ error: 'path does not exist' }, { status: 404 });
	}
	let entries: DirEntry[];
	try {
		entries = listDirectory(dir).entries;
	} catch {
		entries = []; // unreadable (EACCES/EPERM): show it as an empty folder
	}
	return json({ path: dir, entries });
};
