import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { markItemRead } from '$lib/server/inbox';
import { notFound } from '$lib/server/http';
import { getWorkItemDetail } from '$lib/server/workitems';

// One item, whole: the row as the Inbox sees it, its run ledger, its Updates and the remembered
// proposal. Viewing marks read (mailbox semantics) — only ever sets, never un-reads.
export const GET: RequestHandler = ({ params }) => {
	const item = getWorkItemDetail(params.publicId);
	if (!item) return notFound(`work item ${params.publicId}`);
	markItemRead(params.publicId);
	return json(item);
};
