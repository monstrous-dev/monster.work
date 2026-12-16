import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { z } from 'zod';
import { keyForSlug } from '$lib/server/work-types';
import { ChatError, getWorkTypeChat } from '$lib/server/work-type-graphs';
import { ImageAttachmentInput, toPromptImages } from '$lib/server/attachments';
import { describeZodIssues } from '$lib/server/validation';

// One process-chat turn: { message } → { ok: true, reply, draft, errors, note }. Refusals come
// back as { ok: false, code, error } with a status the dock can show inline: 404 unknown work
// type, 409 a pending draft or a busy session, 502 the pi session failed (the failure is also
// recorded in the chat).

const ChatSendSchema = z.object({
	message: z.string().trim().min(1, 'Say something first').max(4_000, 'Keep a chat message under 4,000 characters'),
	images: z.array(ImageAttachmentInput).max(6).optional()
});

export const POST: RequestHandler = async ({ params, request }) => {
	const key = keyForSlug(params.slug);
	if (!key) return json({ ok: false, code: 'unknown-type', error: `unknown work type '${params.slug}'` }, { status: 404 });
	const parsed = ChatSendSchema.safeParse(await request.json().catch(() => null));
	if (!parsed.success) return json({ ok: false, code: 'chat-failed', error: describeZodIssues(parsed.error.issues) }, { status: 400 });
	try {
		const turn = await getWorkTypeChat().sendMessage(key, parsed.data.message, toPromptImages(parsed.data.images));
		return json({ ok: true, ...turn });
	} catch (e) {
		if (!(e instanceof ChatError)) throw e;
		const status = e.code === 'unknown-type' ? 404 : e.code === 'chat-failed' ? 502 : 409;
		return json({ ok: false, code: e.code, error: e.message }, { status });
	}
};
