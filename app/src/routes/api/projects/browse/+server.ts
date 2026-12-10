import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { browseFolders, browseStartDir } from '$lib/server/folder-browse';

// GET /api/projects/browse?path=… — list the folders inside a directory, for the in-app folder
// browser the registry's Browse… opens. Read-only, folders only, no OS dialog and no PowerShell:
// the listing is one synchronous readdir, so the browser paints instantly.
//
// No `path` (or an empty one) on Windows returns the drive list — the one place with no parent.
export const GET: RequestHandler = ({ url }) => {
	const wanted = url.searchParams.get('path') ?? '';
	const out = browseFolders(wanted);
	if (!out.ok) return json({ error: out.error }, { status: out.status });
	return json({ ...out.listing, start: browseStartDir() });
};
