import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { db } from '$lib/server/db';
import { getRun } from '$lib/server/workitems';
import { runZeroshot } from '$lib/server/zeroshot';

// Stop one run (POST /api/runs/<id>/stop): the same graceful path the Chief's stop_run tool
// takes — `zeroshot stop <runId>` — so the cluster gets the CLI's own shutdown, not a kill.
export const POST: RequestHandler = ({ params }) => {
	const run = getRun(Number(params.id));
	if (!run) return json({ error: 'no such run' }, { status: 404 });
	if (!run.runId) {
		return json({ error: 'this run never reached the engine (no zeroshot run id)' }, { status: 409 });
	}
	const r = runZeroshot(['stop', run.runId], 30_000);
	if (!r.ok) {
		return json(
			{ error: `zeroshot stop failed: ${r.stderr.trim().slice(-300) || 'unknown error'}` },
			{ status: 409 }
		);
	}
	return json({ stopped: true, runId: Number(params.id) });
};
