import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { acceptIntake } from '$lib/server/intake';

// THE intake surface: any pi session or the webapp's form files work through THE intake contract
// (intake.ts). Validation and refusals live there, unit-tested without a server; this file only
// maps the outcome onto HTTP — a 400 whose body names the field, never a stack trace.
export const POST: RequestHandler = async ({ request }) => {
	// undefined is never the result of parsing JSON — it is how an empty or unparseable body arrives here.
	const body: unknown = await request.json().catch(() => undefined);
	const outcome = acceptIntake(body);
	if (!outcome.ok) return json({ error: outcome.error }, { status: 400 });
	return json(outcome.item, { status: 201 });
};
