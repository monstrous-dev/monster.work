import type { PageLoad } from './$types';
import { api } from '$lib/client/api';

// One session chat: the fork of a run's worker session, read + continued. The page titles itself
// from the row; the conversation rides the direct-session stream (the file is the transcript).
export const load: PageLoad = async ({ fetch, params }) => {
	try {
		return {
			info: await api.directSession(params.key, { fetch }),
			error: null as string | null
		};
	} catch {
		return { info: null, error: 'Lost the local server — the session chat is unreachable right now.' };
	}
};
