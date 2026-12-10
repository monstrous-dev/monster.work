import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { db } from '$lib/server/db';
import { liveRuns } from '$lib/server/zeroshot';

// The clusters actually running right now (GET /api/inflight) — the reopen modal's data. This is
// process truth: a run the ledger still calls "running" but whose cluster died is the idle
// watchdog's business, not in-flight work.
export const GET: RequestHandler = () => json({ runs: liveRuns(db()) });
