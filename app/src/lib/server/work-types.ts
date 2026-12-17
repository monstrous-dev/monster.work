import type { DatabaseSync } from 'node:sqlite';
import { z } from 'zod';
import { db } from '$lib/server/db';
import { type DeliveryLevel, type WorkType, type ZeroshotProfile } from '$lib/types';
import { describeZodIssues } from '$lib/server/validation';
import { parseModelRef } from '$lib/server/model-settings';
import { keyForSlug, slugFor } from '$lib/client/format';

export { keyForSlug, slugFor };

// ——— Work types (chief's archetypes, under their honest name) ———
// One control surface per work type: how that kind of work is PROCESSED (auto-run on queue,
// auto-confirm classification, the pi model its sessions use) and how it is DELIVERED (the
// default delivery level applied when the person does not choose one). Settings live in the
// settings table as JSON. Runs execute on the embedded pi runtime (pirun.ts) — the only engine;
// the type's process graph (work-type-graphs.ts) is what a run actually walks.

export interface WorkTypeSettings {
	/** Applied at queue time when the person never chose a delivery level for the item. */
	deliveryLevel: DeliveryLevel;
	/** The processor starts a run as soon as an item of this type is queued. */
	autoRun: boolean;
	/** The rope a run gets, in minutes (5–120). */
	timeoutMinutes: number;
	/** The processor confirms the classifier's proposal for this type without asking. */
	autoConfirm: boolean;
	/** This type's pi model (`provider/id`) for its runs; null inherits the app-wide default. */
	model: string | null;
	/** Last save, for the cards' 'updated' line. */
	updatedAt: string;
}

const SETTING_PREFIX = 'work-type:';

/* the delivery default is UI-honest too: only levels a run actually delivers */
const WIRED_DELIVERY = z.enum(['leave-local', 'push']);
const TIMEOUT_MINUTES = z.coerce.number().int().min(5).max(120);

// Migration-safe by construction: a stored settings row that predates a field has no such key,
// so readSettings' merge fills it from DEFAULTS — and a legacy row's stored `engine` key is
// simply stripped by the schema (zod object parsing drops unknown keys). Every type seeds 'pi'
// settings; every run dispatches pi regardless of what an old row ever said, because nothing
// reads an engine field anymore (the zeroshot engine was removed, 2026-12-17).
const DEFAULTS: Record<ZeroshotProfile, WorkTypeSettings> = {
	default: { deliveryLevel: 'leave-local', autoRun: true, timeoutMinutes: 20, autoConfirm: true, model: null, updatedAt: '' },
	bugfix: { deliveryLevel: 'leave-local', autoRun: true, timeoutMinutes: 20, autoConfirm: true, model: null, updatedAt: '' },
	feature: { deliveryLevel: 'leave-local', autoRun: true, timeoutMinutes: 40, autoConfirm: true, model: null, updatedAt: '' },
	chore: { deliveryLevel: 'leave-local', autoRun: true, timeoutMinutes: 15, autoConfirm: true, model: null, updatedAt: '' }
};

export const WORK_TYPE_LABELS: Record<ZeroshotProfile, string> = {
	default: 'Default',
	bugfix: 'Bug fix',
	feature: 'Feature',
	chore: 'Chore / Refactor'
};

export const WORK_TYPE_DESCRIPTIONS: Record<ZeroshotProfile, string> = {
	default: 'The general process graph — anything that fits no other type',
	bugfix: 'Debug Workflow — a planner scopes the fix, a worker implements it, a validator checks the result',
	feature: 'Worker + Validator — one worker builds it, a validator can reject and loop the work',
	chore: 'Single Worker — one worker, one pass, a small token budget'
};

const SettingsInput = z.object({
	deliveryLevel: WIRED_DELIVERY,
	autoRun: z.boolean(),
	timeoutMinutes: TIMEOUT_MINUTES,
	autoConfirm: z.boolean(),
	/** A stored `provider/id` reference; null = inherit the app-wide default (Settings → Agent).
	    Optional so a pre-model row still parses — the DEFAULTS merge supplies null. */
	model: z
		.string()
		.nullable()
		.refine((v) => v === null || parseModelRef(v) !== null, 'model must be a `provider/id` reference')
		.transform((v) => parseModelRef(v))
		.optional(),
	updatedAt: z.string().optional()
});

function readSettings(key: ZeroshotProfile, database: DatabaseSync): WorkTypeSettings {
	const row = database.prepare('SELECT value FROM settings WHERE key = ?').get(SETTING_PREFIX + key) as
		{ value: string } | undefined;
	if (!row) return { ...DEFAULTS[key] };
	try {
		const parsed = SettingsInput.safeParse(JSON.parse(row.value));
		return parsed.success ? { ...DEFAULTS[key], ...parsed.data } : { ...DEFAULTS[key] };
	} catch {
		return { ...DEFAULTS[key] };
	}
}

export function getWorkTypeSettings(key: ZeroshotProfile, database: DatabaseSync = db()): WorkTypeSettings {
	return readSettings(key, database);
}

const SettingsPatch = z.object({
	deliveryLevel: WIRED_DELIVERY.optional(),
	autoRun: z.boolean().optional(),
	timeoutMinutes: TIMEOUT_MINUTES.optional(),
	autoConfirm: z.boolean().optional(),
	/** null clears the type's pick — the UI's "Default (…)" option — and inherits again. */
	model: z
		.string()
		.nullable()
		.refine((v) => v === null || parseModelRef(v) !== null, 'model must be a `provider/id` reference')
		.transform((v) => parseModelRef(v))
		.optional()
});

export function saveWorkTypeSettings(
	key: ZeroshotProfile,
	patch: unknown,
	database: DatabaseSync = db()
): { ok: true; settings: WorkTypeSettings } | { ok: false; status: number; error: string } {
	const parsed = SettingsPatch.safeParse(patch);
	if (!parsed.success) return { ok: false, status: 400, error: describeZodIssues(parsed.error.issues) };
	const next = { ...readSettings(key, database), ...parsed.data, updatedAt: new Date().toISOString() };
	const checked = SettingsInput.safeParse(next);
	if (!checked.success) return { ok: false, status: 400, error: describeZodIssues(checked.error.issues) };
	database
		.prepare(
			`INSERT INTO settings (key, value) VALUES (?, ?)
			 ON CONFLICT(key) DO UPDATE SET value = excluded.value`
		)
		.run(SETTING_PREFIX + key, JSON.stringify({ ...checked.data, updatedAt: next.updatedAt }));
	// `next` (not checked.data): the merge guarantees every field is present.
	return { ok: true, settings: { ...next } };
}

export function countItemsForType(key: ZeroshotProfile, database: DatabaseSync): number {
	const row = database
		.prepare(
			`SELECT COUNT(*) AS n FROM work_items WHERE profile = ? AND deletedAt IS NULL
			 AND (targetProject IS NULL OR REPLACE(targetProject, CHAR(92), '/') COLLATE NOCASE IN (SELECT REPLACE(path, CHAR(92), '/') FROM projects WHERE unregisteredAt IS NULL))`
		)
		.get(key) as { n: number | bigint } | undefined;
	return Number(row?.n ?? 0);
}

export function listWorkTypes(database: DatabaseSync = db()): WorkType[] {
	return (['default', 'bugfix', 'feature', 'chore'] as const).map((key) => {
		return {
			key,
			slug: slugFor(key),
			label: WORK_TYPE_LABELS[key],
			description: WORK_TYPE_DESCRIPTIONS[key],
			items: countItemsForType(key, database),
			settings: readSettings(key, database)
		};
	});
}

export function getWorkType(key: ZeroshotProfile, database: DatabaseSync = db()): WorkType | null {
	return listWorkTypes(database).find((t) => t.key === key) ?? null;
}
