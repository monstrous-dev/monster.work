import type { ZodIssue } from 'zod';
import { z } from 'zod';
import type { DatabaseSync } from 'node:sqlite';
import { db } from '$lib/server/db';
import { createWorkItem } from '$lib/server/workitems';
import { ZEROSHOT_PROFILES, type WorkItem } from '$lib/types';

// ——— THE INTAKE CONTRACT ———
// The single validated schema every work item enters through, whatever the surface (the webapp's
// form, a pi session's POST /api/intake). Mirrors chief's contract (title >= 3, text >= 10,
// optional target project); chief's `rawText` is accepted as an alias for `spec` so a session's
// call ports unchanged. There is no other way to create a work_items row.

export const IntakeInput = z.object({
	title: z.string().trim().min(3, 'title needs at least 3 characters').max(200),
	spec: z.string().min(10, 'spec needs at least 10 characters').max(20_000),
	targetProject: z.string().trim().min(1).optional(),
	/** A named zeroshot profile (ADR-0021); omitted = zeroshot's own default cluster config. */
	profile: z.enum(ZEROSHOT_PROFILES).optional()
});

export type IntakeInput = z.infer<typeof IntakeInput>;

export type IntakeOutcome = { ok: true; item: WorkItem } | { ok: false; error: string };

/** `title: title needs at least 3 characters` — the field first, so a caller reading a 400 knows what to fix. */
function describe(issues: ZodIssue[]): string {
	return issues.map((i) => (i.path.length ? `${i.path.map(String).join('.')}: ${i.message}` : i.message)).join('; ');
}

/** Validate an unknown body against the contract and create the item in status `intake`. Never throws on bad input. */
export function acceptIntake(body: unknown, database: DatabaseSync = db()): IntakeOutcome {
	// undefined is how an empty or unparseable body arrives here.
	if (body === undefined || body === null || typeof body !== 'object' || Array.isArray(body)) {
		return { ok: false, error: 'body must be JSON matching the intake contract' };
	}
	const raw = body as Record<string, unknown>;
	const candidate = { ...raw, spec: raw.spec ?? (typeof raw.rawText === 'string' ? raw.rawText : undefined) };
	const parsed = IntakeInput.safeParse(candidate);
	if (!parsed.success) return { ok: false, error: describe(parsed.error.issues) };
	return { ok: true, item: createWorkItem(parsed.data, database) };
}
