import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { db, SCHEMA_VERSION } from '$lib/server/db';

// Liveness probe (stack prefs §15) — the Doorway polls it cross-origin, so hooks.server.ts keeps
// it public. Touches the SQLite file so a dead or unreadable DB reports here first.
export const GET: RequestHandler = () => {
	try {
		db().prepare('SELECT 1').get();
	} catch {
		return json({ status: 'unhealthy' }, { status: 503 });
	}
	return json({ status: 'ok', service: 'monster.work', schema: SCHEMA_VERSION });
};
