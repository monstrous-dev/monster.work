import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { listProjectsWithInsights, registerProject } from '$lib/server/projects';
import { sfeSummary } from '$lib/server/sfe';
import { enqueueSfeScan } from '$lib/server/sfe-jobs';
import { isSfeToolEnabled } from '$lib/server/tools';

// The project registry: GET lists every registered folder with its insights (the /projects
// table); POST registers one — an existing directory, a unique path, a name. While the SFE tool
// is enabled a fresh registration also gets its composition map scanned right away.

export const GET: RequestHandler = async () => json({ projects: listProjectsWithInsights() });

export const POST: RequestHandler = async ({ request }) => {
	const body: unknown = await request.json().catch(() => undefined);
	const out = registerProject(body);
	if (!out.ok) return json({ error: out.error }, { status: out.status });
	if (isSfeToolEnabled()) {
		try {
			// Background scan: registration returns immediately; the sidebar notifies when the map is ready.
			enqueueSfeScan(
				{ projectId: out.project.id, projectName: out.project.name, projectPath: out.project.path },
				'registration'
			);
		} catch (e) {
			console.warn('[monster.work] SFE scan on registration failed:', e instanceof Error ? e.message : e);
		}
	}
	return json({ project: { ...out.project, sfe: sfeSummary(out.project.path) } }, { status: 201 });
};
