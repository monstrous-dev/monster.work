import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { getWorkItemByPublicId, getWorkItemDetail, hasLiveRun } from '$lib/server/workitems';
import { isRegisteredProject } from '$lib/server/projects';
import { canStartAnotherRun, capRefusalMessage, hasLiveRunOnProject } from '$lib/server/run-limits';
import { engineForItem, startRunForItem } from '$lib/server/pirun';
import { notAuthenticatedMessage, piReady } from '$lib/server/pi';
import { probeZeroshot } from '$lib/server/zeroshot';

// Spawn one run for the item, on its work type's engine (zeroshot CLI, or the embedded pi
// runtime — pirun.ts). The ledger row is written before the engine starts and the work runs
// detached from this request; the UI follows the run by polling.
// The registry gates runs too: a disconnected project's queued work never leaves the machine.
// The concurrency cap gates runs as well (run-limits.ts): this route used to bypass the processor's
// own single-slot rule, and five clusters once edited one working tree at the same time.
export const POST: RequestHandler = async ({ params }) => {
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
	if (engineForItem(item) === 'pi') {
		if (!(await piReady())) return json({ error: notAuthenticatedMessage() }, { status: 503 });
	} else if (!probeZeroshot()) {
		return json(
			{ error: 'zeroshot CLI not found on PATH — install @the-open-engine/zeroshot (v7.x)' },
			{ status: 503 }
		);
	}
	const { run } = startRunForItem(item);
	return json({ run, item: getWorkItemDetail(params.publicId) }, { status: 202 });
};
