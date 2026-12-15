import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { directSessionInfo } from '$lib/server/run-chat';

// GET /api/direct/sessions/<key> — one session row, so a chat page can title itself before the
// stream connects. The conversation itself rides the sibling /chat route (SSE); this is the
// one-read envelope.
export const GET: RequestHandler = ({ params }) => {
	const out = directSessionInfo(params.key);
	return json(out.body, { status: out.status });
};
