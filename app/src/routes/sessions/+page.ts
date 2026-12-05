import { api } from '$lib/client/api';
import type { PageLoad } from './$types';

// The sessions table's one read. A lost local server is not a crash: the page says so and stays up.
export const load: PageLoad = async ({ fetch }) => {
	try {
		return { sessions: (await api.homeSessions({ fetch })).sessions, error: null as string | null };
	} catch {
		return {
			sessions: [],
			error: 'Lost the local server — sessions are unreachable right now.'
		};
	}
};
