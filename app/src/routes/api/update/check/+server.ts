import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { checkForUpdate } from '$lib/server/updates';

// Is a newer commit published? `?fetch=0` answers from the cached remote ref (no network);
// the default refreshes origin/main first, at most once per five minutes.
export const GET: RequestHandler = ({ url }) =>
	json(checkForUpdate({ fetch: url.searchParams.get('fetch') !== '0' }));
