import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import {
	getWorkType,
	keyForSlug,
	saveConfigOverride,
	resetConfigOverride,
	saveWorkTypeSettings,
	WORK_TYPE_DESCRIPTIONS,
	WORK_TYPE_LABELS
} from '$lib/server/work-types';
import { getWorkTypeGraphDetail } from '$lib/server/work-type-graphs';
import { getDefaultModel } from '$lib/server/model-settings';
import { env } from '$lib/server/env';
import { db } from '$lib/server/db';

// One work type's page payload. GET (?v=N renders a past version): the graph detail with its
// pele diagrams rendered server-side, the version timeline, the pending draft and the chat's
// messages — plus the app-wide defaultModel, so the type's Model select can label its
// "Default (…)" option without a second round trip. PUT: the controls — { engine?,
// deliveryLevel?, autoRun?, timeoutMinutes?, autoConfirm?, model?, config?, resetConfig? };
// config saves an edited cluster config (JSON object) as the override file, resetConfig removes it.

export const GET: RequestHandler = async ({ params, url }) => {
	const key = keyForSlug(params.slug);
	if (!key) return json({ error: `unknown work type '${params.slug}'` }, { status: 404 });
	const detail = getWorkTypeGraphDetail(params.slug, url.searchParams.get('v'));
	if (!detail) return json({ error: `unknown work type '${params.slug}'` }, { status: 404 });
	const type = getWorkType(key, db(), env.home);
	return json({
		detail: { ...detail, slug: params.slug, label: WORK_TYPE_LABELS[key], description: WORK_TYPE_DESCRIPTIONS[key] },
		type,
		defaultModel: getDefaultModel(db())
	});
};

export const PUT: RequestHandler = async ({ params, request }) => {
	const key = keyForSlug(params.slug);
	if (!key) return json({ error: `unknown work type '${params.slug}'` }, { status: 404 });
	const body = (await request.json().catch(() => undefined)) as Record<string, unknown> | undefined;
	if (!body) return json({ error: 'body must be JSON' }, { status: 400 });

	if (body.resetConfig === true) resetConfigOverride(key, env.home);

	const settingsPatch: Record<string, unknown> = {};
	for (const field of ['engine', 'deliveryLevel', 'autoRun', 'timeoutMinutes', 'autoConfirm', 'model'] as const) {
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
