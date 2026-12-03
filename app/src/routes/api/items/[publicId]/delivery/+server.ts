import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { z } from 'zod';
import { badRequest, notFound, refused } from '$lib/server/http';
import { describeZodIssues } from '$lib/server/validation';
import { getWorkItemDetail, setDeliveryLevel } from '$lib/server/workitems';
import { DELIVERY_LEVELS } from '$lib/types';

// Choose how the finished work leaves the machine: POST { level }. Anything beyond leave-local
// waits for an approval after a passing run.
const DeliveryBody = z.object({ level: z.enum(DELIVERY_LEVELS) });

export const POST: RequestHandler = async ({ params, request }) => {
	if (!getWorkItemDetail(params.publicId)) return notFound(`work item ${params.publicId}`);
	// undefined is never the result of parsing JSON — it is how an empty or unparseable body arrives here.
	const body: unknown = await request.json().catch(() => undefined);
	const parsed = DeliveryBody.safeParse(body);
	if (!parsed.success) return badRequest(describeZodIssues(parsed.error.issues));
	try {
		setDeliveryLevel(params.publicId, parsed.data.level);
		return json({ item: getWorkItemDetail(params.publicId) });
	} catch (e) {
		return refused(e);
	}
};
