import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { listAllRuns } from '$lib/server/workitems';

// The /runs ledger: every run across every visible work item, newest first. Chief parity —
// verdicts, durations and the reason a run stopped, one table.

export const GET: RequestHandler = async () => json({ runs: listAllRuns() });
