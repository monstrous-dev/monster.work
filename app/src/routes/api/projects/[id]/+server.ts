import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { deleteProject } from '$lib/server/projects';

// Unregister a project. 409 while active work items still target it — close them first.

export const DELETE: RequestHandler = ({ params }) => {
	const out = deleteProject(Number(params.id));
	if (!out.ok) return json({ error: out.error }, { status: out.status });
	return json({ ok: true });
};
