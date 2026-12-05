import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import {
	getWorkType,
	keyForSlug,
	saveConfigOverride,
	resetConfigOverride,
	saveWorkTypeSettings
} from '$lib/server/work-types';
import { env } from '$lib/server/env';
import { db } from '$lib/server/db';

// One work type's controls. PUT body: { deliveryLevel?, autoRun?, autoConfirm?, config?, resetConfig? }.
// config saves an edited cluster config (JSON object) as the override file; resetConfig removes it.

export const PUT: RequestHandler = async ({ params, request }) => {
	const key = keyForSlug(params.slug);
	if (!key) return json({ error: `unknown work type '${params.slug}'` }, { status: 404 });
	const body = (await request.json().catch(() => undefined)) as Record<string, unknown> | undefined;
	if (!body) return json({ error: 'body must be JSON' }, { status: 400 });

	if (body.resetConfig === true) resetConfigOverride(key, env.home);

	const settingsPatch: Record<string, unknown> = {};
	for (const field of ['deliveryLevel', 'autoRun', 'autoConfirm'] as const) {
		if (body[field] !== undefined) settingsPatch[field] = body[field];
	}
	if (Object.keys(settingsPatch).length > 0) {
		const out = saveWorkTypeSettings(key, settingsPatch, db());
		if (!out.ok) return json({ error: out.error }, { status: out.status });
	}
	if (body.config !== undefined) {
		const out = saveConfigOverride(key, body.config, env.home);
		if (!out.ok) return json({ error: out.error }, { status: out.status });
	}
	return json({ type: getWorkType(key, db(), env.home) });
};
