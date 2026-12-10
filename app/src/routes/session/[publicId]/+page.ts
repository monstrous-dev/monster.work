import { api } from '$lib/client/api';
import type { PageLoad } from './$types';

// The raw session transcript read. ?run=<rowId> picks a run; absent selects the newest.
export const load: PageLoad = async ({ fetch, params, url }) => {
	const runParam = url.searchParams.get('run');
	try {
		return {
			page: await api.session(params.publicId, runParam ? Number(runParam) : undefined, { fetch }),
			error: null as string | null
		};
	} catch {
		return { page: null, error: 'Lost the local server — the session transcript is unreachable right now.' };
	}
};
