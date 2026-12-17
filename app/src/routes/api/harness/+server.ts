import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { piStatus } from '$lib/server/pi';
import { getProcessor, processorDisabled } from '$lib/server/processor';
import { liveRunRows } from '$lib/server/run-support';

// What runs the work, as the settings page shows it: the in-process pi runtime, the background
// processor's state and the runs live right now (ledger truth — see liveRunRows).
export const GET: RequestHandler = async () => {
	return json({
		pi: await piStatus(),
		processor: getProcessor().getState(),
		processorDisabled: processorDisabled(),
		liveRuns: liveRunRows()
	});
};
