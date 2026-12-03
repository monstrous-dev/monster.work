import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { grillSpec } from '$lib/server/grill';
import { createGrillSession, notAuthenticatedMessage, piReady } from '$lib/server/pi';

// "Grill it first" (/inbox/new): a rough request in, 3–5 sharpening questions out. Synchronous
// JSON — one short-lived pi session, nothing persisted, 503 in so many words when pi has no
// credentials yet.
export const POST: RequestHandler = async ({ request }) => {
	// undefined is never the result of parsing JSON — it is how an empty or unparseable body arrives here.
	const body: unknown = await request.json().catch(() => undefined);
	const outcome = await grillSpec(body, {
		createSession: () => createGrillSession(),
		isReady: () => piReady(),
		notAuthenticatedMessage: notAuthenticatedMessage()
	});
	if (!outcome.ok) {
		return json({ error: outcome.error, ...(outcome.code ? { code: outcome.code } : {}) }, { status: outcome.status });
	}
	return json({ questions: outcome.questions });
};
