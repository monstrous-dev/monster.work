import { z } from 'zod';
import { db } from '$lib/server/db';

// ——— Direct-mode access (the workbench spec §3) ———
// Direct sessions get full read/edit/bash in the project folder — the deliberate, armed reversal
// of "work runs through zeroshot, never through this session". The person keeps one global knob
// (Settings → Runtime): full, files-only (bash stripped), or off. Managed mode is never touched.

export const DIRECT_ACCESS_LEVELS = ['full', 'files', 'off'] as const;
export type DirectAccess = (typeof DIRECT_ACCESS_LEVELS)[number];

const ACCESS_KEY = 'direct_mode_access';

const schema = z.enum(DIRECT_ACCESS_LEVELS);

/** The stored access level, defaulting to 'full' (the locked decision: full folder access). */
export function getDirectAccess(database = db()): DirectAccess {
	const row = database.prepare('SELECT value FROM settings WHERE key = ?').get(ACCESS_KEY) as
		{ value: string } | undefined;
	if (!row) return 'full';
	const parsed = schema.safeParse(row.value);
	return parsed.success ? parsed.data : 'full';
}

/** Store a level; unknown values are refused at the API layer and never reach here. */
export function setDirectAccess(value: DirectAccess, database = db()): void {
	database
		.prepare(
			`INSERT INTO settings (key, value) VALUES (?, ?)
		 ON CONFLICT(key) DO UPDATE SET value = excluded.value`
		)
		.run(ACCESS_KEY, value);
}
