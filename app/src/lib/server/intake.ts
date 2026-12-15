import { z } from 'zod';
import type { DatabaseSync } from 'node:sqlite';
import { db } from '$lib/server/db';
import { DELIVERY_LEVELS, ZEROSHOT_PROFILES, type WorkItem } from '$lib/types';
import { createWorkItem } from '$lib/server/workitems';
import { findRegisteredProject } from '$lib/server/projects';
import { describeZodIssues } from '$lib/server/validation';
import { manualSfeAssignment } from '$lib/server/sfe';
import { assignSfeInBackground } from '$lib/server/sfe-jobs';
import { isSfeToolEnabled } from '$lib/server/tools';
import type { SfeAssignment } from '$lib/types';

// ——— THE INTAKE CONTRACT ———
// The single validated schema every work item enters through, whatever the surface (the webapp's
// form, a pi session's POST /api/intake). Mirrors chief's contract (title >= 3, text >= 10,
// optional target project); chief's `rawText` is accepted as an alias for `spec` so a session's
// call ports unchanged. The delivery level (ADR-0008) and the items this one waits on are part
// of it too. There is no other way to create a work_items row.

export const IntakeInput = z.object({
	title: z.string().trim().min(3, 'title needs at least 3 characters').max(200),
	spec: z.string().min(10, 'spec needs at least 10 characters').max(20_000),
	targetProject: z.string().trim().min(1).optional(),
	/** A named zeroshot profile (ADR-0021); omitted or `default` = the classifier may choose. */
	profile: z.enum(ZEROSHOT_PROFILES).optional(),
	/** How the finished work leaves the machine; `leave-local` (the default) needs no approval. */
	deliveryLevel: z.enum(DELIVERY_LEVELS).optional(),
	/** publicIds of open items this one waits on. */
	blockedBy: z.array(z.string().trim().min(1)).max(50).optional(),
	/** Manual/grill SFE fields (used only when the SFE tool is off; when it is on, the tool assigns). */
	sfe: z
		.object({
			surface: z.string().trim().max(240).nullable().optional(),
			feature: z.string().trim().max(240).nullable().optional(),
			entity: z.string().trim().max(240).nullable().optional()
		})
		.optional()
});

export type IntakeInput = z.infer<typeof IntakeInput>;

export type IntakeOutcome = { ok: true; item: WorkItem } | { ok: false; error: string };

/** Validate an unknown body against the contract and create the item in status `captured`. Never throws on bad input. */
export function acceptIntake(body: unknown, database: DatabaseSync = db()): IntakeOutcome {
	// undefined is how an empty or unparseable body arrives here.
	if (body === undefined || body === null || typeof body !== 'object' || Array.isArray(body)) {
		return { ok: false, error: 'body must be JSON matching the intake contract' };
	}
	const raw = body as Record<string, unknown>;
	const candidate = { ...raw, spec: raw.spec ?? (typeof raw.rawText === 'string' ? raw.rawText : undefined) };
	const parsed = IntakeInput.safeParse(candidate);
	if (!parsed.success) return { ok: false, error: describeZodIssues(parsed.error.issues) };
	// The registry gates every target: work may only be filed against a registered project — by
	// NAME or by path. The registry's path is what gets stored either way, so the board's scoping
	// and a run's cwd see the same string whichever way the filer said it.
	if (parsed.data.targetProject) {
		const project = findRegisteredProject(parsed.data.targetProject, database);
		if (!project) {
			return {
				ok: false,
				error: `project is not registered: ${parsed.data.targetProject} — register it at /projects first`
			};
		}
		parsed.data.targetProject = project.path;
	}
	// The SFE tool, when enabled, always assigns a Surface · Core Feature · Entity from the
	// project's map (scanning on demand when the map is missing or stale). When the tool is off,
	// any fields the grill/form gathered are kept as a manual assignment.
	let sfe: SfeAssignment | null = null;
	if (isSfeToolEnabled(database) && parsed.data.targetProject) {
		try {
			sfe = assignSfeInBackground(
				parsed.data.targetProject,
				{ title: parsed.data.title, spec: parsed.data.spec },
				{ database }
			).assignment;
		} catch (e) {
			console.warn('[monster.work] SFE assignment on intake failed:', e instanceof Error ? e.message : e);
		}
	} else if (!isSfeToolEnabled(database) && parsed.data.sfe) {
		sfe = manualSfeAssignment(parsed.data.targetProject ?? null, parsed.data.sfe);
	}
	try {
		return { ok: true, item: createWorkItem({ ...parsed.data, sfe }, database) };
	} catch (e) {
		// Unknown ids in blockedBy are the one thing the schema cannot see.
		return { ok: false, error: e instanceof Error ? e.message : String(e) };
	}
}
