import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { deleteProject } from '$lib/server/projects';
import { db } from '$lib/server/db';
import { describeZodIssues } from '$lib/server/validation';
import { z } from 'zod';

// Unregister a project. 409 while active work items still target it — close them first.
// PUT renames it or sets its dev command (the preview chip's start line).

const PutInput = z.object({
	name: z.string().trim().min(1).max(120).optional(),
	devCommand: z
		.string()
		.trim()
		.max(500)
		.refine((v) => !v.includes('\n') && !v.includes('\r'), 'a dev command is one line')
		.optional()
});

export const PUT: RequestHandler = async ({ params, request }) => {
	const body: unknown = await request.json().catch(() => undefined);
	const parsed = PutInput.safeParse(body);
	if (!parsed.success) return json({ error: describeZodIssues(parsed.error.issues) }, { status: 400 });
	const id = Number(params.id);
	const row = db().prepare('SELECT id FROM projects WHERE id = ?').get(id);
	if (!row) return json({ error: 'no such project' }, { status: 404 });
	if (parsed.data.name !== undefined) db().prepare('UPDATE projects SET name = ? WHERE id = ?').run(parsed.data.name, id);
	if (parsed.data.devCommand !== undefined) {
		db().prepare('UPDATE projects SET devCommand = ? WHERE id = ?').run(parsed.data.devCommand, id);
	}
	const updated = db().prepare('SELECT id, name, path, devCommand FROM projects WHERE id = ?').get(id);
	return json(updated);
};

export const DELETE: RequestHandler = ({ params }) => {
	const out = deleteProject(Number(params.id));
	if (!out.ok) return json({ error: out.error }, { status: out.status });
	return json({ ok: true });
};
