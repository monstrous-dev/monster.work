import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { isToolKey, listTools, setToolEnabled } from '$lib/server/tools';
import { listProjects } from '$lib/server/projects';
import { enqueueSfeScan } from '$lib/server/sfe-jobs';

// Switch one tool on or off (the Tools tab's switch). Stored in the settings table.
export const PATCH: RequestHandler = async ({ params, request }) => {
	if (!isToolKey(params.key)) return json({ error: `no such tool: ${params.key}` }, { status: 404 });
	const body: unknown = await request.json().catch(() => undefined);
	const enabled = (body as { enabled?: unknown } | null)?.enabled;
	if (typeof enabled !== 'boolean') {
		return json({ error: 'enabled must be true or false' }, { status: 400 });
	}
	const wasEnabled = listTools().find((t) => t.key === params.key)?.enabled ?? false;
	setToolEnabled(params.key, enabled);
	let queued = 0;
	// Switching SFE on starts background scans for every registered project (no click needed).
	if (params.key === 'sfe' && enabled && !wasEnabled) {
		for (const p of listProjects()) {
			try {
				enqueueSfeScan({ projectId: p.id, projectName: p.name, projectPath: p.path }, 'tool-enabled');
				queued++;
			} catch (e) {
				console.warn('[monster.work] SFE scan on enable failed:', e instanceof Error ? e.message : e);
			}
		}
	}
	const tool = listTools().find((t) => t.key === params.key);
	return json({ tool, queued });
};
