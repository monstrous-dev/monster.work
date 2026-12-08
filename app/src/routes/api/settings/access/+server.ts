import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { DIRECT_ACCESS_LEVELS, getDirectAccess, setDirectAccess } from '$lib/server/access';

// The direct-mode access level (the workbench spec §10): one global knob on Settings → Runtime.
// GET = what the page shows; PUT = the person's choice (full | files | off).

export const GET: RequestHandler = () => json({ directModeAccess: getDirectAccess() });

export const PUT: RequestHandler = async ({ request }) => {
	const body: unknown = await request.json().catch(() => undefined);
	const level = (body as { directModeAccess?: unknown } | null)?.directModeAccess;
	if (typeof level !== 'string' || !DIRECT_ACCESS_LEVELS.includes(level as never)) {
		return json({ error: `directModeAccess must be one of ${DIRECT_ACCESS_LEVELS.join(', ')}` }, { status: 400 });
	}
	setDirectAccess(level as (typeof DIRECT_ACCESS_LEVELS)[number]);
	return json({ directModeAccess: getDirectAccess() });
};
