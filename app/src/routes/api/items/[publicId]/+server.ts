import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { getWorkItemDetail } from '$lib/server/workitems';

export const GET: RequestHandler = ({ params }) => {
	const item = getWorkItemDetail(params.publicId);
	if (!item) return json({ error: 'work item not found' }, { status: 404 });
	return json(item);
};
