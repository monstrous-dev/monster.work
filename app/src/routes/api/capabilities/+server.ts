import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { getCapabilityReport } from '$lib/server/capabilities';

// The system check — "is everything installed?" Gated like every /api route by hooks.server.ts
// (same-origin local traffic passes; the hosted SPA needs APP_ORIGIN + the pairing token). The
// probes are timeboxed and the report is cached for 30 s; `?fresh=1` (the settings card's
// Re-check) builds a new one. The pairing token itself is never in the body — only whether one exists.
export const GET: RequestHandler = async ({ url }) =>
	json(await getCapabilityReport({ fresh: url.searchParams.get('fresh') === '1' }));
