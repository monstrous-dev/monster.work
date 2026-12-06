import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { listWorkTypes } from '$lib/server/work-types';
import { getWorkTypeGraphFacts } from '$lib/server/work-type-graphs';
import { db } from '$lib/server/db';

// The work types (chief's archetypes, honest name): one control surface per zeroshot profile —
// how that kind of work is processed and how it is delivered. Each card also carries its
// process-graph facts: the active version, the version count, and a pending draft's id.

export const GET: RequestHandler = async () => {
	const database = db();
	const types = listWorkTypes(database).map((t) => ({ ...t, ...getWorkTypeGraphFacts(t.key, database) }));
	return json({ types });
};
