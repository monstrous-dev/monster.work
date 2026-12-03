import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { abortItemSession } from '$lib/server/pi';
import { getWorkItemByPublicId } from '$lib/server/workitems';

/** Stop the item's running turn. The session aborts and the stream still gets its `done` frame. */
export const POST: RequestHandler = async ({ params }) => {
	if (!getWorkItemByPublicId(params.publicId)) return json({ error: 'work item not found' }, { status: 404 });
	return json({ stopped: await abortItemSession(params.publicId) });
};
