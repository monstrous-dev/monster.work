import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { uiPresence } from '$lib/server/presence';

// Is the webapp open in a browser? The Inbox tab polls /api/inbox every 3 s while visible and
// tags its polls with `x-monster-ui`; presence = a tagged poll within the window.
export const GET: RequestHandler = () => json(uiPresence());
