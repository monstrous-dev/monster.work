import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { liveRunRows } from '$lib/server/run-support';

// The runs actually running right now (GET /api/inflight) — the reopen modal's data. This is
// ledger truth: the boot reconciliation settles run rows orphaned by a crash at startup, so
// between boots a "running" row is the honest in-flight set.
export const GET: RequestHandler = () => json({ runs: liveRunRows() });
