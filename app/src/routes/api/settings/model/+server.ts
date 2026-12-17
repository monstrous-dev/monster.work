import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { piModelCatalog } from '$lib/server/pi';
import { getDefaultModel, parseModelRef, setDefaultModel } from '$lib/server/model-settings';

// The agent's default model (Settings → Agent): which pi model runs when neither the work type
// nor pi's own settings.json pins one.
// GET = the stored default plus the picker's options — the models pi can run on this machine
// (credential-backed), with the registry's size for the "N of M" sentence.
// PUT = { defaultModel: "provider/id" | null } — null is the "pi default (no override)" empty option.

export const GET: RequestHandler = async () => {
	const catalog = await piModelCatalog();
	return json({ defaultModel: getDefaultModel(), ...catalog });
};

export const PUT: RequestHandler = async ({ request }) => {
	const body: unknown = await request.json().catch(() => undefined);
	const value = (body as { defaultModel?: unknown } | null)?.defaultModel;
	const ref = parseModelRef(value);
	if (value !== null && value !== undefined && value !== '' && ref === null) {
		return json({ error: 'defaultModel must be a `provider/id` reference, or null for pi default' }, { status: 400 });
	}
	setDefaultModel(ref);
	return json({ defaultModel: getDefaultModel() });
};
