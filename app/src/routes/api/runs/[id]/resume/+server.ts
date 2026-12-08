import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { z } from 'zod';
import { db } from '$lib/server/db';
import { describeZodIssues } from '$lib/server/validation';
import { runZeroshot } from '$lib/server/zeroshot';

// Resume a failed/settled zeroshot run with the person's note (the workbench spec §10) — the
// item page's "Resume with note" affordance. Same call the conductor's resume_run tool makes:
// `zeroshot resume <runId> "<prompt>"`. The input carries the ZEROshot run id (runs.runId).

const ResumeInput = z.object({ prompt: z.string().trim().min(1).max(4000) });

export const POST: RequestHandler = async ({ params, request }) => {
	const body: unknown = await request.json().catch(() => undefined);
	const parsed = ResumeInput.safeParse(body);
	if (!parsed.success) return json({ error: describeZodIssues(parsed.error.issues) }, { status: 400 });
	const run = db().prepare('SELECT runId FROM runs WHERE id = ?').get(Number(params.id)) as
		{ runId: string | null } | undefined;
	if (!run) return json({ error: 'no such run' }, { status: 404 });
	if (!run.runId) return json({ error: 'this run never reached the engine (no zeroshot run id)' }, { status: 409 });
	const r = runZeroshot(['resume', run.runId, parsed.data.prompt], 15_000);
	if (!r.ok) {
		return json(
			{ error: r.stderr.trim().slice(-400) || r.stdout.trim().slice(-400) || 'resume failed' },
			{ status: 502 }
		);
	}
	return json({ ok: true, runId: run.runId });
};
