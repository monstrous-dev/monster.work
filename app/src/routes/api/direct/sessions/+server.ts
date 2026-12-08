import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { z } from 'zod';
import { db } from '$lib/server/db';
import {
	deleteDirectSessionRow,
	insertDirectSession,
	listDirectSessions,
	renameDirectSession
} from '$lib/server/direct';
import { describeZodIssues } from '$lib/server/validation';

// Named direct sessions per project (the workbench spec §10). A session row is one pi session
// living in the project folder; the chat itself rides /api/direct/sessions/[key]/chat.

const CreateInput = z.object({ projectId: z.number().int().positive(), title: z.string().trim().max(120).optional() });
const PatchInput = z.object({ key: z.string().trim().min(1), title: z.string().trim().min(1).max(120) });

export const GET: RequestHandler = ({ url }) => {
	const projectId = Number(url.searchParams.get('projectId'));
	if (!Number.isInteger(projectId) || projectId <= 0) {
		return json({ error: 'a numeric ?projectId is required' }, { status: 400 });
	}
	return json({ sessions: listDirectSessions(projectId) });
};

export const POST: RequestHandler = async ({ request }) => {
	const body: unknown = await request.json().catch(() => undefined);
	const parsed = CreateInput.safeParse(body);
	if (!parsed.success) return json({ error: describeZodIssues(parsed.error.issues) }, { status: 400 });
	const project = db().prepare('SELECT id FROM projects WHERE id = ?').get(parsed.data.projectId);
	if (!project) return json({ error: 'no such project' }, { status: 404 });
	const row = insertDirectSession(parsed.data.projectId, parsed.data.title);
	return json({ session: row }, { status: 201 });
};

export const PATCH: RequestHandler = async ({ request }) => {
	const body: unknown = await request.json().catch(() => undefined);
	const parsed = PatchInput.safeParse(body);
	if (!parsed.success) return json({ error: describeZodIssues(parsed.error.issues) }, { status: 400 });
	try {
		const row = renameDirectSession(parsed.data.key, parsed.data.title);
		if (!row) return json({ error: 'no such session' }, { status: 404 });
		return json({ session: row });
	} catch (e) {
		return json({ error: e instanceof Error ? e.message : String(e) }, { status: 400 });
	}
};

export const DELETE: RequestHandler = ({ url }) => {
	const key = url.searchParams.get('key');
	if (!key) return json({ error: 'a ?key is required' }, { status: 400 });
	const gone = deleteDirectSessionRow(key);
	if (!gone) return json({ error: 'no such session' }, { status: 404 });
	return json({ ok: true });
};
