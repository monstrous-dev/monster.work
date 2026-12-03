import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { badRequest } from '$lib/server/http';
import { listTab, readBoard } from '$lib/server/inbox';
import { INBOX_TABS, type ItemTab } from '$lib/tabs';

// The ledger as the conductor and other sessions read it: every live item as the Inbox sees it,
// newest first. `?status=` takes a tab name (urgent, errors, open, in-progress, in-review, done,
// closed) or an exact status; `?project=` scopes to one target path.
export const GET: RequestHandler = ({ url }) => {
	const status = url.searchParams.get('status');
	const project = url.searchParams.get('project');
	if (!status) return json({ items: readBoard({ project }) });
	if ((INBOX_TABS as readonly string[]).includes(status)) {
		if (status === 'feed') return badRequest('the feed lists events — use /api/inbox?tab=feed');
		return json({ items: listTab(status as ItemTab, { project }) });
	}
	return json({ items: readBoard({ project }).filter((i) => i.status === status) });
};
