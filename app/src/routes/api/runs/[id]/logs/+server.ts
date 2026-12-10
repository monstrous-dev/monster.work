import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { runLogTailResponse } from '$lib/server/run-logs';

// GET /api/runs/<runRowId>/logs?tail=60 — the durable record of what a run's workers did
// (docs/specs/2026-12-09-llm-devex-bar.md, D4). Resolves the ledger row id -> zeroshot run id ->
// zeroshot's own per-run message ledger, and returns the tail as JSON. Read-only: diagnosing a
// failed run must not need a model call, and a read-only SQLite open cannot contend with a live
// cluster. The decisions (404/409/400/200 and the clamping) live in run-logs.ts, unit-tested.
export const GET: RequestHandler = ({ params, url }) => {
	const id = Number(params.id);
	if (!Number.isInteger(id) || id < 1) return json({ error: 'no such run' }, { status: 404 });
	const out = runLogTailResponse(id, url.searchParams.get('tail'));
	return json(out.body, { status: out.status });
};
