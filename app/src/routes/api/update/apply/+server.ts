import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { applyUpdate, UPDATE_COMMANDS } from '$lib/server/updates';
import { runningRunCount } from '$lib/server/run-limits';

// Apply an update to THIS checkout: pull, install, build. The running server keeps serving the old
// build until it is restarted, so a half-finished build never takes the app down.
// Refusals carry a sentence the UI shows verbatim: dirty tree, not a git checkout, a live run.
export const POST: RequestHandler = () => {
	const result = applyUpdate({
		blocked: () => {
			const running = runningRunCount();
			if (running > 0) {
				return `${running} run(s) are working in this checkout — let them finish before updating, or the build would swap files under them`;
			}
			return null;
		}
	});
	return json(result, { status: result.ok ? 200 : 409 });
};

export const GET: RequestHandler = () => json({ commands: UPDATE_COMMANDS });
