import type { DatabaseSync } from 'node:sqlite';
import { db } from '$lib/server/db';

// ——— The agent's model settings ———
// Which model the embedded pi runtime runs on. Two layers, one format — a pi model reference,
// `provider/id`, exactly what piStatus.model and pi's own /model picker show:
//
//   · the app-wide default (Settings → Agent)  — the settings table, key `defaultModel`;
//   · the work type's own pick (/work-types/<slug>) — null means "inherit the default".
//
// A run resolves type > settings > (nothing): nothing means pi chooses as it always has
// (pi.ts chooseModel — the settings.json pin, else the first available model). Validation is
// structural: a reference is `provider/id`, both parts non-empty, no whitespace. Whether the
// referenced model exists (and has credentials) is judged at session-build time (pi.ts
// modelFromRef), which falls back to pi's own choice when a stored pick went stale.

/** The settings-table key for the app-wide default, shared with the API and the UI. */
export const DEFAULT_MODEL_KEY = 'defaultModel';

/**
 * A pi model reference (`provider/id`) as the settings store it, or null when the input is not
 * one. Empty/absent means "no override" and normalizes to null; a malformed string is null too —
 * callers treat that as "clear it" (the UI's empty option) rather than an error.
 */
export function parseModelRef(value: unknown): string | null {
	if (value === null || value === undefined || value === '') return null;
	if (typeof value !== 'string') return null;
	const trimmed = value.trim();
	if (!trimmed) return null;
	const slash = trimmed.indexOf('/');
	if (slash <= 0 || slash === trimmed.length - 1) return null;
	const [provider, id] = [trimmed.slice(0, slash), trimmed.slice(slash + 1)];
	if (/\s/.test(provider) || /\s/.test(id)) return null;
	return `${provider}/${id}`;
}

/** The stored default, or null when unset or unreadable. Never throws. */
export function getDefaultModel(database: DatabaseSync = db()): string | null {
	try {
		const row = database.prepare('SELECT value FROM settings WHERE key = ?').get(DEFAULT_MODEL_KEY) as
			{ value?: unknown } | undefined;
		return parseModelRef(row?.value);
	} catch {
		return null;
	}
}

/**
 * Store the default. Null (or anything unparsable) clears it — the picker's empty option is the
 * honest write path for "pi default". Returns the reference in force after the write.
 */
export function setDefaultModel(value: unknown, database: DatabaseSync = db()): string | null {
	const ref = parseModelRef(value);
	database
		.prepare(
			`INSERT INTO settings (key, value) VALUES (?, ?)
			 ON CONFLICT(key) DO UPDATE SET value = excluded.value`
		)
		.run(DEFAULT_MODEL_KEY, ref ?? '');
	return ref;
}

/**
 * The model ONE pi run uses: the work type's own pick wins, then the app-wide default, then
 * nothing — pi chooses (chooseModel). The precedence the runner applies at every session build.
 */
export function resolveRunModel(
	typeModel: string | null | undefined,
	settingsDefault: string | null | undefined
): string | null {
	return typeModel ?? settingsDefault ?? null;
}
