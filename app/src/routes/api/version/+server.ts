import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { BUILD, checkoutState } from '$lib/server/updates';

// What this server is running: the commit the bundle was built from, when it was built, and the
// checkout's state. A page compares its own stamped commit with this one — equal means the page and
// the server are the same code (monster.work's answer to "a new version is live").
export const GET: RequestHandler = () => {
	const state = checkoutState();
	return json({
		commit: BUILD.commit,
		builtAt: BUILD.builtAt,
		checkout: state,
		/** True when the bundle was built from a different commit than the checkout holds. */
		stale: state.isRepo && BUILD.commit !== 'unknown' && state.commit !== BUILD.commit
	});
};
