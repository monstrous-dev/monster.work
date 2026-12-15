import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { db } from '$lib/server/db';
import { readSfeMap } from '$lib/sfe/scan.mjs';
import { scanProjectSfe, sfeSummary } from '$lib/server/sfe';

// One project's composition map. GET reads the current `.monster/sfe.json` (or null); POST runs
// the scanner on demand now — the CLI's own engine, same few seconds — and overwrites the file.
function projectRow(id: number): { id: number; name: string; path: string } | undefined {
	return db().prepare('SELECT id, name, path FROM projects WHERE id = ? AND unregisteredAt IS NULL').get(id) as
		{ id: number; name: string; path: string } | undefined;
}

export const GET: RequestHandler = ({ params }) => {
	const id = Number(params.id);
	const project = Number.isInteger(id) ? projectRow(id) : undefined;
	if (!project) return json({ error: 'no such project' }, { status: 404 });
	return json({
		project: { id: project.id, name: project.name, path: project.path },
		summary: sfeSummary(project.path),
		map: readSfeMap(project.path)
	});
};

export const POST: RequestHandler = ({ params }) => {
	const id = Number(params.id);
	const project = Number.isInteger(id) ? projectRow(id) : undefined;
	if (!project) return json({ error: 'no such project' }, { status: 404 });
	try {
		const result = scanProjectSfe(project.path);
		return json({
			project: { id: project.id, name: project.name, path: project.path },
			summary: sfeSummary(project.path),
			map: result.map,
			durationMs: result.durationMs,
			scanned: true
		});
	} catch (e) {
		return json({ error: e instanceof Error ? e.message : String(e) }, { status: 400 });
	}
};
