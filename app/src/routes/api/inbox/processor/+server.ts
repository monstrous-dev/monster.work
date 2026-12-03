import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { getProcessor } from '$lib/server/processor';

// The status indicator's cheap poll (ADR-0010): is a background agent at work, on what, and how
// long is the queue. The state alone — the tab data lives on /api/inbox.
export const GET: RequestHandler = () => json(getProcessor().getState());
