import { api } from '$lib/client/api';
import type { WorkTypeCard } from '$lib/types';
import type { PageLoad } from './$types';

// The work types catalogue: one card per zeroshot profile with its settings, effective config
// and process-graph facts (active version, version count, pending draft).
export const load: PageLoad = async ({ fetch }) => {
	try {
		return { types: (await api.workTypes({ fetch })).types, error: null as string | null };
	} catch {
		return { types: [] as WorkTypeCard[], error: 'Lost the local server — work types are unreachable right now.' };
	}
};
