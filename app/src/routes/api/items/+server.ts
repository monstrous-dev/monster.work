import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { listWorkItems } from '$lib/server/workitems';

/** The inbox: every live work item with its latest run, newest first. */
export const GET: RequestHandler = () => json({ items: listWorkItems() });
