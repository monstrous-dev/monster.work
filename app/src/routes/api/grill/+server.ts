import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { grillSpec } from '$lib/server/grill';
import { grillSfeContext } from '$lib/server/grill-sfe';
import { createGrillSession, notAuthenticatedMessage, piReady } from '$lib/server/pi';

// "Grill it first" (/inbox/new): a rough request in, 3–5 sharpening questions out. Synchronous
// JSON — one short-lived pi session, nothing persisted, 503 in so many words when pi has no
// credentials yet. The SFE tool decides whether grilling asks about Surface/Core Feature/Entity
// (tool off) or the item is auto-assigned from the project map and grilling skips them (tool on).
export const POST: RequestHandler = async ({ request }) => {
	// undefined is never the result of parsing JSON — it is how an empty or unparseable body arrives here.
	const body: unknown = await request.json().catch(() => undefined);
	const outcome = await grillSpec(body, {
		createSession: (suffix) => (suffix ? createGrillSession(undefined, suffix) : createGrillSession()),
		isReady: () => piReady(),
		notAuthenticatedMessage: notAuthenticatedMessage(),
		sfe: (input) => grillSfeContext(input)
	});
	if (!outcome.ok) {
		return json({ error: outcome.error, ...(outcome.code ? { code: outcome.code } : {}) }, { status: outcome.status });
	}
	return json({ questions: outcome.questions });
};
