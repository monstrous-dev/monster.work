import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { z } from 'zod';
import { db } from '$lib/server/db';
import { getDemoState, setDemoHidden } from '$lib/server/seed-demo';
import { describeZodIssues } from '$lib/server/validation';

// The demo project's visibility (Settings → Demo): GET = the state and where its folder lives;
// POST flips hidden — the data stays, every surface just stops listing it.
export const GET: RequestHandler = () => json(getDemoState(db()));

const ToggleInput = z.object({ visible: z.boolean() });

export const POST: RequestHandler = async ({ request }) => {
	const body: unknown = await request.json().catch(() => undefined);
	const parsed = ToggleInput.safeParse(body);
	if (!parsed.success) return json({ error: describeZodIssues(parsed.error.issues) }, { status: 400 });
	const ok = setDemoHidden(!parsed.data.visible, db());
	if (!ok) return json({ error: 'the demo project has not been seeded on this machine' }, { status: 409 });
	return json(getDemoState(db()));
};
