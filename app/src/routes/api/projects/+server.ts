import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { listProjectsWithInsights, registerProject } from '$lib/server/projects';

// The project registry: GET lists every registered folder with its insights (the /projects
// table); POST registers one — an existing directory, a unique path, a name.

export const GET: RequestHandler = async () => json({ projects: listProjectsWithInsights() });

export const POST: RequestHandler = async ({ request }) => {
	const body: unknown = await request.json().catch(() => undefined);
	const out = registerProject(body);
	if (!out.ok) return json({ error: out.error }, { status: out.status });
	return json({ project: out.project }, { status: 201 });
};
