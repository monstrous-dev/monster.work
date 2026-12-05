import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { homeEvents, homeSseResponse, sendHomeMessage } from '$lib/server/home';
import { getHomeSession, notAuthenticatedMessage, piReady, readHomeHistory, releaseHomeSession } from '$lib/server/pi';

// The home conversation — the chat-first homepage's conductor (ADR-0020). Same contract as the
// work-item stream: GET carries history then live frames; POST stores a message and hands the turn
// to the background. The hosted SPA reaches it with `?token=` (gate.ts SSE_STREAM_ROUTE).
// History comes from the ACTIVE conductor session (a pi session file), never a global transcript —
// the app starts blank and a resumed session replays its own words.

export const GET: RequestHandler = () => {
	const abort = new AbortController();
	const events = homeEvents(
		{
			history: readHomeHistory,
			isReady: () => piReady(),
			notAuthenticatedMessage: notAuthenticatedMessage()
		},
		abort.signal
	);
	return homeSseResponse(events, { abort });
};

export const POST: RequestHandler = async ({ request }) => {
	// undefined is never the result of parsing JSON — it is how an empty or unparseable body arrives here.
	const body: unknown = await request.json().catch(() => undefined);
	const outcome = await sendHomeMessage(body, {
		getSession: () => getHomeSession(),
		releaseSession: releaseHomeSession,
		isReady: () => piReady(),
		notAuthenticatedMessage: notAuthenticatedMessage()
	});
	if (!outcome.ok) {
		return json({ error: outcome.error, ...(outcome.code ? { code: outcome.code } : {}) }, { status: outcome.status });
	}
	return json({ message: outcome.message }, { status: 202 });
};
