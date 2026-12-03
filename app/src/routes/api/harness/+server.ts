import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { piStatus } from '$lib/server/pi';
import { getProcessor, processorDisabled } from '$lib/server/processor';
import { probeZeroshot, liveRuns } from '$lib/server/zeroshot';

// What runs the work (ADR-0019), as the settings page shows it: the zeroshot CLI, the in-process
// pi runtime, the background processor's state and the clusters live right now.
export const GET: RequestHandler = async () => {
	const version = probeZeroshot();
	return json({
		zeroshot: { version, onPath: version !== null },
		pi: await piStatus(),
		processor: getProcessor().getState(),
		processorDisabled: processorDisabled(),
		liveRuns: liveRuns()
	});
};
