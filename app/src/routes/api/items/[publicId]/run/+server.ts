import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { getWorkItemByPublicId, getWorkItemDetail, hasLiveRun } from '$lib/server/workitems';
import { probeZeroshot, startZeroshotRun } from '$lib/server/zeroshot';

// Spawn one zeroshot cluster for the item (ADR-0019). The ledger row is written before the child
// exists and the CLI runs detached from this request; the UI follows the run by polling.
export const POST: RequestHandler = ({ params }) => {
	const item = getWorkItemByPublicId(params.publicId);
	if (!item) return json({ error: 'work item not found' }, { status: 404 });
	if (hasLiveRun(item.id)) return json({ error: 'a run is already live for this item' }, { status: 409 });
	if (!probeZeroshot()) {
		return json(
			{ error: 'zeroshot CLI not found on PATH — install @the-open-engine/zeroshot (v7.x)' },
			{ status: 503 }
		);
	}
	const { run } = startZeroshotRun(item);
	return json({ run, item: getWorkItemDetail(params.publicId) }, { status: 202 });
};
