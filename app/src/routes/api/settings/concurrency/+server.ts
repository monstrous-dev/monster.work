import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import {
	MAX_CONCURRENT_MAX,
	MAX_CONCURRENT_MIN,
	getMaxConcurrentRuns,
	runningRunCount,
	setMaxConcurrentRuns
} from '$lib/server/run-limits';

// How many zeroshot clusters may run at once — Settings → Runtime's concurrency knob.
// GET = the cap in force plus how many slots are taken right now.
// PUT = the person's choice, a whole number 1..4 (1 is the serial default; a run owns the tree).

export const GET: RequestHandler = () =>
	json({ maxConcurrentRuns: getMaxConcurrentRuns(), running: runningRunCount() });

export const PUT: RequestHandler = async ({ request }) => {
	const body: unknown = await request.json().catch(() => undefined);
	const value = (body as { maxConcurrentRuns?: unknown } | null)?.maxConcurrentRuns;
	const n = typeof value === 'number' ? value : Number(value);
	if (!Number.isInteger(n) || n < MAX_CONCURRENT_MIN || n > MAX_CONCURRENT_MAX) {
		return json(
			{ error: `maxConcurrentRuns must be a whole number between ${MAX_CONCURRENT_MIN} and ${MAX_CONCURRENT_MAX}` },
			{ status: 400 }
		);
	}
	setMaxConcurrentRuns(n);
	return json({ maxConcurrentRuns: getMaxConcurrentRuns(), running: runningRunCount() });
};
