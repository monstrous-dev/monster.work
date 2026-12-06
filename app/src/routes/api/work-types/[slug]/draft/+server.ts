import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { z } from 'zod';
import { keyForSlug } from '$lib/server/work-types';
import { ChatError, getWorkTypeChat } from '$lib/server/work-type-graphs';
import { describeZodIssues } from '$lib/server/validation';

// The draft decision: { draftId, decision: 'approve' | 'discard' }. Approve inserts the next
// graph version and activates it; discard rejects the draft and keeps the current graph.

const DecideSchema = z.object({
	draftId: z.coerce.number().int().min(1),
	decision: z.enum(['approve', 'discard'])
});

export const POST: RequestHandler = async ({ params, request }) => {
	const key = keyForSlug(params.slug);
	if (!key) return json({ error: `unknown work type '${params.slug}'` }, { status: 404 });
	const parsed = DecideSchema.safeParse(await request.json().catch(() => null));
	if (!parsed.success) return json({ error: describeZodIssues(parsed.error.issues) }, { status: 400 });
	try {
		const chat = getWorkTypeChat();
		if (parsed.data.decision === 'approve') {
			const version = chat.approveDraft(parsed.data.draftId);
			return json({ ok: true, done: 'approve', version });
		}
		chat.discardDraft(parsed.data.draftId);
		return json({ ok: true, done: 'discard' });
	} catch (e) {
		if (!(e instanceof ChatError)) throw e;
		const status = e.code === 'not-found' ? 404 : 409;
		return json({ ok: false, code: e.code, error: e.message }, { status });
	}
};
