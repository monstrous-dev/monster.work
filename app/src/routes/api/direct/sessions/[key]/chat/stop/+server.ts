import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { abortDirectTurn } from '$lib/server/direct';

// Stop the direct session's running turn — the one way to end a runaway edit/run.
export const POST: RequestHandler = async ({ params }) => {
	const stopped = await abortDirectTurn(params.key);
	return json({ stopped });
};
