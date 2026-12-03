import type { PageLoad } from './$types';
import { api } from '$lib/client/api';
import { parseTab } from '$lib/tabs';

// One tab of the mailbox, server-rendered first and refreshed by the page's 3 s poll. An unknown
// tab in the URL falls back to the default — a stale link never fails the load.
export const load: PageLoad = ({ url, fetch }) =>
	api.inbox(
		{
			tab: parseTab(url.searchParams.get('tab')) ?? undefined,
			project: url.searchParams.get('project')
		},
		{ fetch }
	);
