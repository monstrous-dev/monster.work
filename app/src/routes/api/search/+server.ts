import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { search } from '$lib/server/search';

// One search across work items: ?q= matches the title, the spec and the publicId. Two
// characters minimum — a single character answers the world.
export const GET: RequestHandler = ({ url }) => {
	const q = url.searchParams.get('q') ?? '';
	if (q.trim().length < 2) return json({ error: 'q needs at least 2 characters' }, { status: 400 });
	return json(search(q));
};
