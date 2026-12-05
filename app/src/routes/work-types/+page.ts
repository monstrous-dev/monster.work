import { api } from '$lib/client/api';
import type { WorkType } from '$lib/types';
import type { PageLoad } from './$types';

// The work types catalogue: one card per zeroshot profile with its settings and effective config.
export const load: PageLoad = async ({ fetch }) => {
	try {
		return { types: (await api.workTypes({ fetch })).types, error: null as string | null };
	} catch {
		return { types: [] as WorkType[], error: 'Lost the local server — work types are unreachable right now.' };
	}
};
