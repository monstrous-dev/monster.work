import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { runChatResponse } from '$lib/server/run-chat';

// POST /api/runs/<runRowId>/chat — fork the run's worker pi session into an app-owned direct
// session (full transcript, bound to the project folder) and return its key; the chat surface
// is /chat/<key>, riding the same wire as every other direct session. The worker's own file
// stays the run's own record — the fork is the continuation, the same contract as the done gate's
// hand-off. Resolution (ledger → session id → file) is shared with the terminal route and lives
// in session-terminal.ts; the fork + row creation live in run-chat.ts (unit-tested).
export const POST: RequestHandler = ({ params }) => {
	const id = Number(params.id);
	if (!Number.isInteger(id) || id < 1) return json({ error: 'no such run' }, { status: 404 });
	const out = runChatResponse(id);
	return json(out.body, { status: out.status });
};
