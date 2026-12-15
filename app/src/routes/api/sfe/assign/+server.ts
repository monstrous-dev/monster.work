import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { findRegisteredProject } from '$lib/server/projects';
import { readSfeMapSafe, sfeSummary } from '$lib/server/sfe';
import { assignSfeInBackground } from '$lib/server/sfe-jobs';
import { isSfeToolEnabled } from '$lib/server/tools';

// Preview the SFE assignment for a potential work item (the New form).
//   tool ON  → ensure a fresh map and return the deterministic Surface · Core Feature · Entity
//              assignment the intake will also compute (same function).
//   tool OFF → no assignment; return the existing map's nodes so the form can offer manual picks.
export const POST: RequestHandler = async ({ request }) => {
	const body: unknown = await request.json().catch(() => undefined);
	const raw = (body ?? {}) as { targetProject?: unknown; title?: unknown; spec?: unknown };
	const target = typeof raw.targetProject === 'string' ? raw.targetProject.trim() : '';
	if (!target) return json({ error: 'targetProject is required' }, { status: 400 });
	const title = typeof raw.title === 'string' ? raw.title.slice(0, 500) : '';
	const spec = typeof raw.spec === 'string' ? raw.spec.slice(0, 20_000) : '';
	const project = findRegisteredProject(target);
	if (!project) {
		return json({ error: `project is not registered: ${target}` }, { status: 400 });
	}
	const enabled = isSfeToolEnabled();
	if (!enabled) {
		const map = readSfeMapSafe(project.path);
		return json({
			enabled: false,
			assignment: null,
			map: sfeSummary(project.path),
			nodes: map ? map.nodes.map((n) => ({ id: n.id, kind: n.kind, name: n.name })) : [],
			scanned: false,
			durationMs: 0
		});
	}
	try {
		const out = assignSfeInBackground(project.path, { title, spec });
		return json({
			enabled: true,
			assignment: out.assignment,
			map: sfeSummary(project.path),
			nodes: [],
			scanned: out.scanned,
			durationMs: out.durationMs
		});
	} catch (e) {
		return json({ error: e instanceof Error ? e.message : String(e) }, { status: 400 });
	}
};
