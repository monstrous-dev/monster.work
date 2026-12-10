import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { db } from '$lib/server/db';
import { getDirectAccess } from '$lib/server/access';
import {
	directEvents,
	directSseResponse,
	getDirectSessionRow,
	sendDirectMessage,
	type DirectSendOutcome
} from '$lib/server/direct';
import { notAuthenticatedMessage, piReady } from '$lib/server/pi';
import { directSessionHistory, acquireDirectSession, releaseDirectSession } from '$lib/server/direct';

// One direct session's conversation — the workbench spec §10. Same contract as the home stream:
// GET carries history (the live pi session's own transcript; a cold session replays its recorded
// ledger turns, announced partial) then live frames; POST stores a message and hands the turn to
// the background. The hosted SPA reaches it with `?token=` (gate.ts SSE_STREAM_ROUTE).

const access = () => getDirectAccess(db());

export const GET: RequestHandler = ({ params, url }) => {
	const row = getDirectSessionRow(params.key);
	if (!row) return json({ error: 'no such session' }, { status: 404 });
	const abort = new AbortController();
	const events = directEvents(params.key, {
		history: () => directSessionHistory(params.key) ?? [],
		isReady: () => piReady(),
		notAuthenticatedMessage: notAuthenticatedMessage()
	});
	void url; // the token rides the query string; the seam has already read it
	return directSseResponse(events, { abort });
};

export const POST: RequestHandler = async ({ params, request }) => {
	const row = getDirectSessionRow(params.key);
	if (!row) return json({ error: 'no such session' }, { status: 404 });
	// 'off' is gated inside sendDirectMessage (403 before any session opens) — so by the time a
	// session is acquired, the level is one of the two real access shapes.
	const level = access();
	const body: unknown = await request.json().catch(() => undefined);
	const outcome: DirectSendOutcome = await sendDirectMessage(params.key, body, {
		getSession: (r) => acquireDirectSession(r, level === 'full' ? 'full' : 'files'),
		// The full pi session for pi's native /commands — /model /compact /thinking act on it.
		getFullSession: (r) => acquireDirectSession(r, level === 'full' ? 'full' : 'files'),
		releaseSession: releaseDirectSession,
		isReady: () => piReady(),
		notAuthenticatedMessage: notAuthenticatedMessage()
	});
	if (!outcome.ok) {
		return json({ error: outcome.error, ...(outcome.code ? { code: outcome.code } : {}) }, { status: outcome.status });
	}
	return json({ message: outcome.message }, { status: 202 });
};
