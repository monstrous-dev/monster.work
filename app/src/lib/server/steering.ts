import type { DatabaseSync } from 'node:sqlite';
import { z } from 'zod';
import { db } from '$lib/server/db';
import { describeZodIssues } from '$lib/server/validation';

// ——— Steering notes (the workbench spec §7) ———
// A note captured while a run is live (or after a failure) that the NEXT run's input carries as
// "## Steering notes (from the person)". The honesty rule of the whole workbench: a message NEVER
// reaches a live run — sessions take no outside input mid-turn — so steering is always explicitly
// "applies at the next run". The note is cleared once the run has actually spawned.

const SteeringInput = z.object({ note: z.string().trim().min(1).max(2000) });

export const STEERING_SECTION_TITLE =
	'## Steering notes (from the person, captured while a previous run was live — treat as instructions)';

/** Compile the section that `execute()` appends to a run input. Empty string when there is no note. */
export function steeringSection(note: string | null | undefined): string {
	return note ? `\n\n${STEERING_SECTION_TITLE}\n${note.trim()}\n` : '';
}

export type SteeringOutcome = { ok: true; note: string } | { ok: false; status: number; error: string };

/** Replace (or set) the item's pending steering note. The UI copy says a new note replaces a pending one. */
export function addSteering(publicId: string, body: unknown, database: DatabaseSync = db()): SteeringOutcome {
	const parsed = SteeringInput.safeParse(body);
	if (!parsed.success) return { ok: false, status: 400, error: describeZodIssues(parsed.error.issues) };
	const item = database.prepare('SELECT id FROM work_items WHERE publicId = ? AND deletedAt IS NULL').get(publicId) as
		{ id: number } | undefined;
	if (!item) return { ok: false, status: 404, error: 'work item not found' };
	database.prepare('UPDATE work_items SET steeringNote = ? WHERE id = ?').run(parsed.data.note, item.id);
	return { ok: true, note: parsed.data.note };
}

export function peekSteering(publicId: string, database: DatabaseSync = db()): string | null {
	const r = database
		.prepare('SELECT steeringNote FROM work_items WHERE publicId = ? AND deletedAt IS NULL')
		.get(publicId) as { steeringNote: string | null } | undefined;
	return r?.steeringNote ?? null;
}

/** The internal-id read `execute()` uses while composing the run input. */
export function peekSteeringById(itemId: number, database: DatabaseSync = db()): string | null {
	const r = database.prepare('SELECT steeringNote FROM work_items WHERE id = ?').get(itemId) as
		{ steeringNote: string | null } | undefined;
	return r?.steeringNote ?? null;
}

export function clearSteering(publicId: string, database: DatabaseSync = db()): void {
	database.prepare('UPDATE work_items SET steeringNote = NULL WHERE publicId = ? AND deletedAt IS NULL').run(publicId);
}

/** Clear by internal id — what `execute()` calls after a run has actually spawned. */
export function clearSteeringById(itemId: number, database: DatabaseSync = db()): void {
	database.prepare('UPDATE work_items SET steeringNote = NULL WHERE id = ?').run(itemId);
}
