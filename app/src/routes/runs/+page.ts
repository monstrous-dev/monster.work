import { api } from '$lib/client/api';
import type { PageLoad } from './$types';

// The runs ledger read. A lost local server is not a crash — the page says so.
export const load: PageLoad = async ({ fetch }) => {
	try {
		return { runs: (await api.runs({ fetch })).runs, error: null as string | null };
	} catch {
		return { runs: [], error: 'Lost the local server — the run ledger is unreachable right now.' };
	}
};
