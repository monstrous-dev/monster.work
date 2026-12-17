import fs from 'node:fs';
import path from 'node:path';
import type { DatabaseSync } from 'node:sqlite';
import { z } from 'zod';
import { db } from '$lib/server/db';
import { env } from '$lib/server/env';
import { type DeliveryLevel, type RunEngine, type WorkType, type ZeroshotProfile } from '$lib/types';
import { describeZodIssues } from '$lib/server/validation';
import { parseModelRef } from '$lib/server/model-settings';
import { keyForSlug, slugFor } from '$lib/client/format';

export { keyForSlug, slugFor };

// ——— Work types (chief's archetypes, under their honest name) ———
// One control surface per zeroshot profile: how that kind of work is PROCESSED (the cluster
// config override, auto-run on queue, auto-confirm classification) and how it is DELIVERED (the
// default delivery level applied when the person does not choose one). Settings live in the
// settings table as JSON; the cluster override lives in $MONSTER_WORK_HOME/profiles/<name>.json,
// exactly where zeroshot looks before falling back to the bundled config.

export interface WorkTypeSettings {
	/** What executes this type's runs: the zeroshot CLI, or the embedded pi runtime (pirun.ts). */
	engine: RunEngine;
	/** Applied at queue time when the person never chose a delivery level for the item. */
	deliveryLevel: DeliveryLevel;
	/** The processor starts a run as soon as an item of this type is queued. */
	autoRun: boolean;
	/** The rope a cluster gets for one run, in minutes (5–120). */
	timeoutMinutes: number;
	/** The processor confirms the classifier's proposal for this type without asking. */
	autoConfirm: boolean;
	/** This type's pi model (`provider/id`) for its runs; null inherits the app-wide default. */
	model: string | null;
	/** Last save, for the cards' 'updated' line. */
	updatedAt: string;
}

const SETTING_PREFIX = 'work-type:';

/* the delivery default is UI-honest too: only levels the engine actually delivers */
const WIRED_DELIVERY = z.enum(['leave-local', 'push']);
const TIMEOUT_MINUTES = z.coerce.number().int().min(5).max(120);

// Migration-safe by construction: a stored settings row that predates `engine` has no engine key,
// so readSettings' merge fills it from DEFAULTS — every type now seeds 'pi' (the graph migration:
// feature and bugfix joined chore on the embedded pi runtime, 2026-12-17; `default` stays
// zeroshot until its graph earns trust). An explicit engine in a saved row always wins.
const DEFAULTS: Record<ZeroshotProfile, WorkTypeSettings> = {
	default: { engine: 'zeroshot', deliveryLevel: 'leave-local', autoRun: true, timeoutMinutes: 20, autoConfirm: true, model: null, updatedAt: '' },
	bugfix: { engine: 'pi', deliveryLevel: 'leave-local', autoRun: true, timeoutMinutes: 20, autoConfirm: true, model: null, updatedAt: '' },
	feature: { engine: 'pi', deliveryLevel: 'leave-local', autoRun: true, timeoutMinutes: 40, autoConfirm: true, model: null, updatedAt: '' },
	chore: { engine: 'pi', deliveryLevel: 'leave-local', autoRun: true, timeoutMinutes: 15, autoConfirm: true, model: null, updatedAt: '' }
};

const RUN_ENGINE = z.enum(['zeroshot', 'pi']);

export const WORK_TYPE_LABELS: Record<ZeroshotProfile, string> = {
	default: 'Default',
	bugfix: 'Bug fix',
	feature: 'Feature',
	chore: 'Chore / Refactor'
};

export const WORK_TYPE_DESCRIPTIONS: Record<ZeroshotProfile, string> = {
	default: "zeroshot's own default cluster config — anything that fits no other type",
	bugfix: 'Debug Workflow — a planner scopes the fix, a worker implements it, a validator checks the result',
	feature: 'Worker + Validator — one worker builds it, a validator can reject and loop the work',
	chore: 'Single Worker — one worker, one pass, a small token budget'
};

const SettingsInput = z.object({
	engine: RUN_ENGINE.optional(),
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
	engine: RUN_ENGINE.optional(),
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
	// `next` (not checked.data): the merge guarantees every field is present, engine included.
	return { ok: true, settings: { ...next } };
}

/** The cluster config in effect: the override file when present, else the bundled profile. */
export function effectiveConfig(
	key: ZeroshotProfile,
	home: string = env.home
): { config: unknown; source: 'override' | 'bundled' } {
	const overridePath = configOverridePath(key, home);
	if (fs.existsSync(overridePath)) {
		try {
			return { config: JSON.parse(fs.readFileSync(overridePath, 'utf8')), source: 'override' };
		} catch {
			/* a broken override falls through to the bundled config */
		}
	}
	try {
		const bundled = path.resolve('src/lib/server/profiles', `${key}.json`);
		return { config: JSON.parse(fs.readFileSync(bundled, 'utf8')), source: 'bundled' };
	} catch {
		return { config: null, source: 'bundled' };
	}
}

export function configOverridePath(key: ZeroshotProfile, home: string = env.home): string {
	return path.join(home, 'profiles', `${key}.json`);
}

/** Save an edited cluster config as the override file. The JSON must at least be an object. */
export function saveConfigOverride(
	key: ZeroshotProfile,
	config: unknown,
	home: string = env.home
): { ok: true } | { ok: false; status: number; error: string } {
	if (config === null || typeof config !== 'object' || Array.isArray(config)) {
		return { ok: false, status: 400, error: 'the cluster config must be a JSON object' };
	}
	const overridePath = configOverridePath(key, home);
	fs.mkdirSync(path.dirname(overridePath), { recursive: true });
	fs.writeFileSync(overridePath, JSON.stringify(config, null, '\t') + '\n');
	return { ok: true };
}

/** Remove the override: the bundled profile is back in charge. */
export function resetConfigOverride(key: ZeroshotProfile, home: string = env.home): { ok: true } {
	try {
		fs.rmSync(configOverridePath(key, home), { force: true });
	} catch {
		/* already gone */
	}
	return { ok: true };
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

export function listWorkTypes(database: DatabaseSync = db(), home: string = env.home): WorkType[] {
	return (['default', 'bugfix', 'feature', 'chore'] as const).map((key) => {
		const { config, source } = effectiveConfig(key, home);
		return {
			key,
			slug: slugFor(key),
			label: WORK_TYPE_LABELS[key],
			description: WORK_TYPE_DESCRIPTIONS[key],
			config,
			configSource: source,
			items: countItemsForType(key, database),
			settings: readSettings(key, database)
		};
	});
}

export function getWorkType(
	key: ZeroshotProfile,
	database: DatabaseSync = db(),
	home: string = env.home
): WorkType | null {
	return listWorkTypes(database, home).find((t) => t.key === key) ?? null;
}
