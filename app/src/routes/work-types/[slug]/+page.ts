import { error } from '@sveltejs/kit';
import { ApiError, api } from '$lib/client/api';
import { keyForSlug } from '$lib/client/format';
import type { WorkType, WorkTypeGraphDetail } from '$lib/types';
import type { PageLoad } from './$types';

// One work type's graph page (chief's archetype page, ported): the CURRENT graph as a pele
// render, a toggle to render any past version (?v=N), the version timeline, the pending draft
// with its node-level diff, and the docked process-editing chat. Diagrams are rendered on the
// server; a chat turn and a draft decision are the JSON endpoints.
export const load: PageLoad = async ({ fetch, params, url }) => {
	const key = keyForSlug(params.slug);
	if (!key) error(404, `unknown work type '${params.slug}'`);
	const v = Number.parseInt(url.searchParams.get('v') ?? '', 10);
	try {
		const { detail, type, defaultModel } = await api.workTypeDetail(
			params.slug,
			Number.isFinite(v) && v > 0 ? v : undefined,
			{ fetch }
		);
		return { detail, type, defaultModel, error: null as string | null };
	} catch (e) {
		if (e instanceof ApiError && e.status === 404) error(404, `unknown work type '${params.slug}'`);
		return {
			detail: null as WorkTypeGraphDetail | null,
			type: null as WorkType | null,
			defaultModel: null as string | null,
			error: 'Lost the local server — the graph is read-only right now.'
		};
	}
};
