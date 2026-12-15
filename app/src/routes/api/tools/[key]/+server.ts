import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { isToolKey, listTools, setToolEnabled } from '$lib/server/tools';

// Switch one tool on or off (the Tools tab's switch). Stored in the settings table.
export const PATCH: RequestHandler = async ({ params, request }) => {
	if (!isToolKey(params.key)) return json({ error: `no such tool: ${params.key}` }, { status: 404 });
	const body: unknown = await request.json().catch(() => undefined);
	const enabled = (body as { enabled?: unknown } | null)?.enabled;
	if (typeof enabled !== 'boolean') {
		return json({ error: 'enabled must be true or false' }, { status: 400 });
	}
	setToolEnabled(params.key, enabled);
	const tool = listTools().find((t) => t.key === params.key);
	return json({ tool });
};
