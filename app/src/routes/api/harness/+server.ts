import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { piStatus } from '$lib/server/pi';
import { getProcessor, processorDisabled } from '$lib/server/processor';
import { probeZeroshot, liveRuns } from '$lib/server/zeroshot';
import { recentRuns } from '$lib/server/workitems';
import { runSentence } from '$lib/prose';

// What runs the work (ADR-0019), as the settings page shows it: the zeroshot CLI, the in-process
// pi runtime, the background processor's state and the clusters live right now.
export const GET: RequestHandler = async () => {
	const version = probeZeroshot();
	return json({
		zeroshot: { version, onPath: version !== null },
		pi: await piStatus(),
		processor: getProcessor().getState(),
		processorDisabled: processorDisabled(),
		liveRuns: liveRuns(),
		// the API never carries a raw summary/error: one cleaned sentence per run, nothing else
		recentRuns: recentRuns(5).map((r) => ({
			id: r.id,
			runId: r.runId,
			status: r.status,
			startedAt: r.startedAt,
			finishedAt: r.finishedAt,
			itemPublicId: r.itemPublicId,
			itemTitle: r.itemTitle,
			sentence: runSentence({ status: r.status, summary: r.summary, error: r.error, receipt: null })
		}))
	});
};
