import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { approveItem } from '$lib/server/delivery';
import { getWorkItemDetail } from '$lib/server/workitems';

// Approve the delivery gate (ADR-0008): deliver at the item's level and close the item. A
// delivery that fails leaves the item in review with the reason on it.
export const POST: RequestHandler = async ({ params }) => {
	const outcome = await approveItem(params.publicId);
	if (!outcome.ok) {
		return json(
			{ error: outcome.error, ...(outcome.item ? { item: getWorkItemDetail(params.publicId) } : {}) },
			{ status: outcome.status }
		);
	}
	return json({ item: getWorkItemDetail(params.publicId), delivery: outcome.delivery });
};
