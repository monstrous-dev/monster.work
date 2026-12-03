import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { notFound, refused } from '$lib/server/http';
import { dropItem, getWorkItemDetail } from '$lib/server/workitems';

// Close an item by hand: status `dropped` — the Inbox's Closed tab. Refused while a run is live.
export const POST: RequestHandler = ({ params }) => {
	if (!getWorkItemDetail(params.publicId)) return notFound(`work item ${params.publicId}`);
	try {
		dropItem(params.publicId);
		return json({ item: getWorkItemDetail(params.publicId) });
	} catch (e) {
		return refused(e);
	}
};
