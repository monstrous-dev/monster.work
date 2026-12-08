import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { addSteering, clearSteering, peekSteering } from '$lib/server/steering';

// The item's pending steering note (the workbench spec §10): set/replace, peek, clear. Honest
// semantics everywhere: the note applies at the NEXT run — never to a live cluster.

export const GET: RequestHandler = ({ params }) => json({ note: peekSteering(params.publicId) });

export const POST: RequestHandler = async ({ params, request }) => {
	const body: unknown = await request.json().catch(() => undefined);
	if (body && typeof body === 'object' && 'clear' in body && (body as { clear: unknown }).clear === true) {
		clearSteering(params.publicId);
		return json({ ok: true, note: null });
	}
	const outcome = addSteering(params.publicId, body);
	if (!outcome.ok) return json({ error: outcome.error }, { status: outcome.status });
	return json({ ok: true, note: outcome.note });
};
