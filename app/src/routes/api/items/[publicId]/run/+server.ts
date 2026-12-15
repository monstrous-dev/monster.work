import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { getWorkItemByPublicId, getWorkItemDetail, hasLiveRun } from '$lib/server/workitems';
import { isRegisteredProject } from '$lib/server/projects';
import { canStartAnotherRun, capRefusalMessage, hasLiveRunOnProject } from '$lib/server/run-limits';
import { probeZeroshot, startZeroshotRun } from '$lib/server/zeroshot';

// Spawn one zeroshot cluster for the item (ADR-0019). The ledger row is written before the child
// exists and the CLI runs detached from this request; the UI follows the run by polling.
// The registry gates runs too: a disconnected project's queued work never leaves the machine.
// The concurrency cap gates runs as well (run-limits.ts): this route used to bypass the processor's
// own single-slot rule, and five clusters once edited one working tree at the same time.
export const POST: RequestHandler = ({ params }) => {
	const item = getWorkItemByPublicId(params.publicId);
	if (!item) return json({ error: 'work item not found' }, { status: 404 });
	if (item.targetProject && !isRegisteredProject(item.targetProject)) {
		return json(
			{ error: `project is not registered: ${item.targetProject} — register it at /projects to run` },
			{ status: 400 }
		);
	}
	if (hasLiveRun(item.id)) return json({ error: 'a run is already live for this item' }, { status: 409 });
	if (!canStartAnotherRun()) return json({ error: capRefusalMessage() }, { status: 409 });
	// One cluster per working tree, whatever the cap allows: a same-project run queues instead.
	if (item.targetProject && hasLiveRunOnProject(item.targetProject)) {
		return json(
			{ error: `a run is already live on ${item.targetProject} — one cluster per working tree; it starts when that run finishes` },
			{ status: 409 }
		);
	}
	if (!probeZeroshot()) {
		return json(
			{ error: 'zeroshot CLI not found on PATH — install @the-open-engine/zeroshot (v7.x)' },
			{ status: 503 }
		);
	}
	const { run } = startZeroshotRun(item);
	return json({ run, item: getWorkItemDetail(params.publicId) }, { status: 202 });
};
