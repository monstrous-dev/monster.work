import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { runLogTailResponse } from '$lib/server/run-logs';

// The last lines of a run's worker output — the audit trail (GET /api/runs/<runRowId>/logs?tail=60).
// All decisions live in run-logs.ts: this adapter is status + JSON, like every other /api route.

export const GET: RequestHandler = async ({ params, url }) => {
	const response = runLogTailResponse(Number(params.id), url.searchParams.get('tail'));
	return json(response.body, { status: response.status });
};
