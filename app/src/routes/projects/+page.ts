import { api } from '$lib/client/api';
import type { PageLoad } from './$types';

// The registry read: every registered folder with its ledger facts. A lost local server is not a
// crash — the page says so and the register form still explains the gate.
export const load: PageLoad = async ({ fetch }) => {
	try {
		return { projects: (await api.projects({ fetch })).projects, error: null as string | null };
	} catch {
		return {
			projects: [],
			error: 'Lost the local server — the registry is unreachable right now.'
		};
	}
};
