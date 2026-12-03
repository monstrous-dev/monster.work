import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { abortHomeSession } from '$lib/server/pi';

// Stop the conductor's running turn — the one way to end a runaway answer.
export const POST: RequestHandler = async () => {
	const stopped = await abortHomeSession();
	return json({ stopped });
};
