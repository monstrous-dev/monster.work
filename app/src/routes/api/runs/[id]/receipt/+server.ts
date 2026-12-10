import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { receiptArtifactResponse } from '$lib/server/run-artifact';
import { getRun } from '$lib/server/workitems';

// The run's zsresult receipt artifact (GET /api/runs/<runRowId>/receipt) — the file a person used to
// open by hand after a failed run, now one link away from the ledger row. All decisions live in
// run-artifact.ts: this adapter is status + JSON, like every other /api route.

export const GET: RequestHandler = async ({ params }) => {
	const id = Number(params.id);
	const r = receiptArtifactResponse(Number.isInteger(id) ? getRun(id) : null);
	return r.status === 200
		? new Response(r.body, { status: 200, headers: { 'content-type': 'application/json; charset=utf-8' } })
		: json(r.body, { status: r.status });
};
