import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { listWorkTypes } from '$lib/server/work-types';

// The work types (chief's archetypes, honest name): one control surface per zeroshot profile —
// how that kind of work is processed and how it is delivered.

export const GET: RequestHandler = async () => json({ types: listWorkTypes() });
