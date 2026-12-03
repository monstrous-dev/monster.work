import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { getProcessor, processorDisabled } from '$lib/server/processor';

// The processor's start/stop toggle (Settings → System). `{ running: false }` disarms the tick —
// what is already running keeps running; `{ running: true }` arms it again. Under the
// MONSTER_NO_PROCESSOR test seam the toggle is inert and says so.
export const POST: RequestHandler = async ({ request }) => {
	if (processorDisabled()) {
		return json({ error: 'the processor is switched off by MONSTER_NO_PROCESSOR' }, { status: 409 });
	}
	const body: unknown = await request.json().catch(() => undefined);
	const running = typeof body === 'object' && body !== null && 'running' in body ? Boolean(body.running) : null;
	if (running === null) return json({ error: 'body must be { "running": true | false }' }, { status: 400 });
	const processor = getProcessor();
	if (running) processor.start();
	else processor.stop();
	return json(processor.getState());
};
