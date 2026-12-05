import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { listHomeSessions } from '$lib/server/pi';

// Every conductor conversation — the Sessions drawer's and /sessions page's one read.
// The list comes from pi's own session files under pi-sessions/home, active one flagged.

export const GET: RequestHandler = async () => json({ sessions: await listHomeSessions() });
