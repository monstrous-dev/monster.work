import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { z } from 'zod';
import { badRequest, notFound, refused } from '$lib/server/http';
import { describeZodIssues } from '$lib/server/validation';
import { getWorkItemDetail, setDependencies } from '$lib/server/workitems';

// The dependencies editor: POST { blockedBy: [publicId, …] } — the open items this one waits
// on. An item with unfinished targets is never auto-started and reads as urgent (blocked).
const BlockedByBody = z.object({ blockedBy: z.array(z.string().trim().min(1)).max(50) });

export const POST: RequestHandler = async ({ params, request }) => {
	if (!getWorkItemDetail(params.publicId)) return notFound(`work item ${params.publicId}`);
	// undefined is never the result of parsing JSON — it is how an empty or unparseable body arrives here.
	const body: unknown = await request.json().catch(() => undefined);
	const parsed = BlockedByBody.safeParse(body);
	if (!parsed.success) return badRequest(describeZodIssues(parsed.error.issues));
	try {
		setDependencies(params.publicId, parsed.data.blockedBy);
		return json({ item: getWorkItemDetail(params.publicId) });
	} catch (e) {
		return refused(e);
	}
};
