import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { activateHomeSession } from '$lib/server/pi';
import { env } from '$lib/server/env';

// Point the conductor at another conversation. Body: { path } to resume, or { fresh: true } for a
// blank chat. Refused with 409 while a turn is running — stop it first; 404 for an unknown path.

export const POST: RequestHandler = async ({ request }) => {
	const body = (await request.json().catch(() => undefined)) as { path?: unknown; fresh?: unknown } | undefined;
	const fresh = body?.fresh === true;
	const path = body?.path;
	if (!fresh && typeof path !== 'string') {
		return json({ error: 'pass a session path or fresh: true' }, { status: 400 });
	}
	const out = await activateHomeSession(env.home, fresh ? null : (path as string));
	if (!out.ok) return json({ error: out.error }, { status: out.status });
	return json({ active: { path: out.path } });
};
