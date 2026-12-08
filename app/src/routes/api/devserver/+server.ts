import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { z } from 'zod';
import { describeZodIssues } from '$lib/server/validation';
import { devServerStatus, startDevServer, stopDevServer } from '$lib/server/devserver';

// One dev server per project (the workbench spec §10): GET = honest state + log tail for the
// chip; POST starts or stops it. The pid in the dev_servers row is the ONLY handle stop uses.

const ActionInput = z.object({
	projectId: z.number().int().positive(),
	action: z.enum(['start', 'stop'])
});

export const GET: RequestHandler = async ({ url }) => {
	const projectId = Number(url.searchParams.get('projectId'));
	if (!Number.isInteger(projectId) || projectId <= 0) {
		return json({ error: 'a numeric ?projectId is required' }, { status: 400 });
	}
	return json(await devServerStatus(projectId));
};

export const POST: RequestHandler = async ({ request }) => {
	const body: unknown = await request.json().catch(() => undefined);
	const parsed = ActionInput.safeParse(body);
	if (!parsed.success) return json({ error: describeZodIssues(parsed.error.issues) }, { status: 400 });
	if (parsed.data.action === 'stop') return json(await stopDevServer(parsed.data.projectId));
	return json(await startDevServer(parsed.data.projectId));
};
