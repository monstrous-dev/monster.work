import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { rejectItem } from '$lib/server/delivery';
import { getWorkItemDetail } from '$lib/server/workitems';

// Reject the delivery gate: the item goes back to `queued` with the reason; the person decides
// the next run. Optional body `{ note }`.
export const POST: RequestHandler = async ({ params, request }) => {
	// undefined is never the result of parsing JSON — it is how an empty or unparseable body arrives here.
	const body: unknown = await request.json().catch(() => undefined);
	const note =
		typeof body === 'object' && body !== null && 'note' in body && typeof body.note === 'string'
			? body.note
			: undefined;
	const outcome = await rejectItem(params.publicId, note);
	if (!outcome.ok) {
		return json(
			{ error: outcome.error, ...(outcome.item ? { item: getWorkItemDetail(params.publicId) } : {}) },
			{ status: outcome.status }
		);
	}
	return json({ item: getWorkItemDetail(params.publicId) });
};
