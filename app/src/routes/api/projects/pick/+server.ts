import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { pickFolder } from '$lib/server/folder-picker';

// Open the OS's own folder dialog on this machine and return the absolute path the person
// picked — { picked: null } when they closed it without choosing. Gated like every other route.

export const POST: RequestHandler = async () => {
	const out = await pickFolder();
	if (!out.ok) return json({ error: out.error }, { status: out.status });
	return json({ picked: out.path });
};
