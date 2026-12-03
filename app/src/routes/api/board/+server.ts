import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { boardCounts } from '$lib/server/workitems';

/** Counts by status — the rail badge and any future board. */
export const GET: RequestHandler = () => json(boardCounts());
