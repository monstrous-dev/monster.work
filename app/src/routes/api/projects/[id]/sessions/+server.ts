import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { db } from '$lib/server/db';
import { listForApp } from '$lib/server/session-store';

// The shared pi session store, read side (2026-12-10 spec §8): every session pi's own discovery
// lists for this project — direct sessions, done items' hand-offs, and sessions a pi terminal
// created — labeled by source. Switching happens through the direct chat (/resume), not here.

export const GET: RequestHandler = ({ params }) => {
	const projectId = Number(params.id);
	if (!Number.isInteger(projectId) || projectId <= 0) {
		return json({ error: 'a numeric project id is required' }, { status: 400 });
	}
	return listForApp(projectId, db()).then(
		(sessions) => json({ sessions }),
		(e: unknown) => json({ error: e instanceof Error ? e.message : String(e) }, { status: 500 })
	);
};
