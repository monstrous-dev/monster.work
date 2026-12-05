import { error } from '@sveltejs/kit';
import { api } from '$lib/client/api';
import { keyForSlug } from '$lib/client/format';
import type { PageLoad } from './$types';

// One work type's controls. The slug resolves to a profile key server-side (shared helper);
// an unknown slug is a 404 before anything renders.
export const load: PageLoad = async ({ fetch, params }) => {
	const key = keyForSlug(params.slug);
	if (!key) error(404, `unknown work type '${params.slug}'`);
	try {
		const types = (await api.workTypes({ fetch })).types;
		const type = types.find((t) => t.key === key);
		if (!type) error(404, `unknown work type '${params.slug}'`);
		return { type, error: null as string | null };
	} catch {
		return {
			type: {
				key,
				slug: params.slug,
				label: key,
				description: '',
				config: null,
				configSource: 'bundled' as const,
				items: 0,
				settings: { deliveryLevel: 'leave-local', autoRun: true, autoConfirm: true, updatedAt: '' }
			},
			error: 'Lost the local server — the controls are read-only right now.'
		};
	}
};
