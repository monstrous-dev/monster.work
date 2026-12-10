import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { sessionResponse } from '$lib/server/session';

// The raw session transcript of a work item's run (GET /api/session/<publicId>?run=<rowId>).
// Absent ?run selects the newest run. The validation lives in sessionResponse (unit-tested);
// this route only translates its verdict.
export const GET: RequestHandler = ({ params, url }) => {
	const out = sessionResponse(params.publicId, url.searchParams.get('run'));
	return json(out.body, { status: out.status });
};
