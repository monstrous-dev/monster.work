import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { counts, inboxQuery, listFeed, listProjects, listTab } from '$lib/server/inbox';
import { getProcessor } from '$lib/server/processor';
import { markUiPoll } from '$lib/server/presence';

// The Inbox's one read endpoint (ADR-0010):
//   GET /api/inbox?tab=<tab>&project=<target path>&since=<last event id>
//     → { tab, project, items | events, counts, processor, projects }
// `tab` defaults to urgent; `project` scopes everything (items, tabs, counts, feed) to one exact
// target path; `since` is the feed's cursor (ids are monotonic). Every answer carries the counts
// for the whole tab bar and the processor state, so the page's 3 s poll keeps it honest. A poll
// with `x-monster-ui` is the browser presence signal /api/presence answers from.
export const GET: RequestHandler = ({ url, request }) => {
	if (request.headers.get('x-monster-ui')) markUiPoll();
	const q = inboxQuery({
		tab: url.searchParams.get('tab'),
		project: url.searchParams.get('project'),
		since: url.searchParams.get('since')
	});
	if (!q.ok) return json({ error: q.error }, { status: 400 });
	const shared = {
		tab: q.tab,
		project: q.project,
		counts: counts({ project: q.project }),
		processor: getProcessor().getState(),
		projects: listProjects()
	};
	if (q.tab === 'feed') return json({ ...shared, events: listFeed({ project: q.project, since: q.since }) });
	return json({ ...shared, items: listTab(q.tab, { project: q.project }) });
};
