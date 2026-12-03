import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { chatEvents, sendChatMessage, sseResponse } from '$lib/server/chat';
import { getItemSession, notAuthenticatedMessage, piReady, releaseItemSession } from '$lib/server/pi';
import { getWorkItemByPublicId } from '$lib/server/workitems';

// The work-item conversation (ADR-0020). GET is the stream every frame of the item arrives on:
// the stored tail of the conversation first, then live. POST stores a user message and hands the
// turn to the background — the reply (deltas, the final message, errors, done) shows up on the
// stream, so opening the stream first and posting second is the intended order.

export const GET: RequestHandler = ({ params }) => {
	const item = getWorkItemByPublicId(params.publicId);
	if (!item) return json({ error: 'work item not found' }, { status: 404 });
	// One abort signal for the generator and the response: a cancelled reader lets go at once.
	const abort = new AbortController();
	const events = chatEvents(
		item,
		{ isReady: () => piReady(), notAuthenticatedMessage: notAuthenticatedMessage() },
		abort.signal
	);
	return sseResponse(events, { abort });
};

export const POST: RequestHandler = async ({ params, request }) => {
	// undefined is never the result of parsing JSON — it is how an empty or unparseable body arrives here.
	const body: unknown = await request.json().catch(() => undefined);
	const outcome = await sendChatMessage(params.publicId, body, {
		getSession: (item) => getItemSession(item),
		releaseSession: releaseItemSession,
		isReady: () => piReady(),
		notAuthenticatedMessage: notAuthenticatedMessage()
	});
	if (!outcome.ok) {
		return json({ error: outcome.error, ...(outcome.code ? { code: outcome.code } : {}) }, { status: outcome.status });
	}
	return json({ message: outcome.message }, { status: 202 });
};
