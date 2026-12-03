import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { z } from 'zod';
import { confirmClassification, getWorkItemDetail } from '$lib/server/workitems';
import { badRequest, notFound, refused } from '$lib/server/http';
import { describeZodIssues } from '$lib/server/validation';
import { ZEROSHOT_PROFILES } from '$lib/types';

// Confirm the classification — the person's yes on a proposal, or their manual pick:
//   POST { profile, targetProject? }  →  { item }   (the item is queued for a run)
const ClassifyBody = z.object({
	profile: z.enum(ZEROSHOT_PROFILES),
	targetProject: z.string().trim().min(1).optional()
});

export const POST: RequestHandler = async ({ params, request }) => {
	if (!getWorkItemDetail(params.publicId)) return notFound(`work item ${params.publicId}`);
	// undefined is never the result of parsing JSON — it is how an empty or unparseable body arrives here.
	const body: unknown = await request.json().catch(() => undefined);
	const parsed = ClassifyBody.safeParse(body);
	if (!parsed.success) return badRequest(describeZodIssues(parsed.error.issues));
	try {
		confirmClassification(params.publicId, parsed.data.profile, parsed.data.targetProject);
		return json({ item: getWorkItemDetail(params.publicId) });
	} catch (e) {
		return refused(e);
	}
};
