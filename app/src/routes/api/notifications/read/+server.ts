import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { markNotificationsRead } from '$lib/server/notifications';

// Mark one notification (or every unread one) as read — called when the person opens the tray.
export const POST: RequestHandler = async ({ request }) => {
	const body: unknown = await request.json().catch(() => undefined);
	const raw = (body ?? {}) as { id?: unknown; all?: unknown };
	const id = typeof raw.id === 'number' && Number.isInteger(raw.id) ? raw.id : null;
	const all = raw.all === true;
	if (!all && id === null) {
		return json({ error: 'send { all: true } or { id: <notification id> }' }, { status: 400 });
	}
	return json(markNotificationsRead({ id, all }));
};
