import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { z } from 'zod';
import { recordEvent } from '$lib/server/events';
import { badRequest, notFound } from '$lib/server/http';
import { describeZodIssues } from '$lib/server/validation';
import { getWorkItemDetail } from '$lib/server/workitems';

// An operator note — the one Update a person writes by hand: POST { text }. It lands in the
// feed (kind `note`) and re-flags the item unread, like any other mail.
const NoteBody = z.object({ text: z.string().trim().min(1).max(2000) });

export const POST: RequestHandler = async ({ params, request }) => {
	const item = getWorkItemDetail(params.publicId);
	if (!item) return notFound(`work item ${params.publicId}`);
	// undefined is never the result of parsing JSON — it is how an empty or unparseable body arrives here.
	const body: unknown = await request.json().catch(() => undefined);
	const parsed = NoteBody.safeParse(body);
	if (!parsed.success) return badRequest(describeZodIssues(parsed.error.issues));
	const event = recordEvent(item.id, 'note', parsed.data.text);
	return json({ event, item: getWorkItemDetail(params.publicId) });
};
