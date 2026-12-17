import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { getRun } from '$lib/server/workitems';
import { stopPiRun } from '$lib/server/pirun';

// Stop one run (POST /api/runs/<id>/stop) — the reopen modal's Stop and any live run the person
// wants ended now. The embedded pi runtime is the only engine: the session is aborted, the run
// settles failed with the reason, and a walk parked at an approval gate is interrupted the same
// way the shutdown sweep does it. A run this process is not executing refuses.
export const POST: RequestHandler = ({ params }) => {
	const run = getRun(Number(params.id));
	if (!run) return json({ error: 'no such run' }, { status: 404 });
	if (!['running', 'review'].includes(run.status)) {
		return json({ error: 'this run is not running' }, { status: 409 });
	}
	if (!stopPiRun(run.id, 'stopped by the person')) {
		return json({ error: 'this run is not executing in this process' }, { status: 409 });
	}
	return json({ stopped: true, runId: run.id });
};
