import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { db } from '$lib/server/db';
import { readSfeMap } from '$lib/sfe/scan.mjs';
import { sfeSummary } from '$lib/server/sfe';
import { enqueueSfeScan, getSfeJob } from '$lib/server/sfe-jobs';

// One project's composition map. GET reads the current `.monster/sfe.json` (or null) plus the
// current/last background scan job; POST queues the SFE CLI as a background job (202) — the
// Projects/Tools buttons never block, and the sidebar notification announces completion.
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
		map: readSfeMap(project.path),
		job: getSfeJob(project.path)
	});
};

export const POST: RequestHandler = ({ params }) => {
	const id = Number(params.id);
	const project = Number.isInteger(id) ? projectRow(id) : undefined;
	if (!project) return json({ error: 'no such project' }, { status: 404 });
	const job = enqueueSfeScan({ projectId: project.id, projectName: project.name, projectPath: project.path }, 'manual');
	return json(
		{
			project: { id: project.id, name: project.name, path: project.path },
			summary: sfeSummary(project.path),
			map: readSfeMap(project.path),
			job,
			queued: true
		},
		{ status: 202 }
	);
};
