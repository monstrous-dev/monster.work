import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { kickProposal } from '$lib/server/proposals';
import { badRequest, notFound, refused } from '$lib/server/http';
import { getWorkItemDetail, setItemStatus } from '$lib/server/workitems';
import { createClassifySession, notAuthenticatedMessage, piReady } from '$lib/server/pi';

// Propose (again) and wait for it — for an item the person wants classified right now, or one
// stuck in `classifying` with no remembered proposal (the app restarted mid-proposal). Never
// fails the request: an off-line pi yields the manual-pick proposal, with the reason on it.
export const POST: RequestHandler = async ({ params }) => {
	const item = getWorkItemDetail(params.publicId);
	if (!item) return notFound(`work item ${params.publicId}`);
	if (item.status !== 'captured' && item.status !== 'classifying') {
		return badRequest(`"${item.title}" is already ${item.status}`);
	}
	try {
		setItemStatus(item.id, 'classifying');
		const proposal = await kickProposal(item, {
			createSession: () => createClassifySession(),
			isReady: () => piReady(),
			notAuthenticatedMessage: notAuthenticatedMessage()
		});
		return json({ proposal, item: getWorkItemDetail(params.publicId) });
	} catch (e) {
		return refused(e);
	}
};
