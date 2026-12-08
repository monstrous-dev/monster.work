import 'dotenv/config';
import os from 'node:os';
import path from 'node:path';
import { z } from 'zod';

// Zod-validated env (stack prefs §19): malformed config fails at boot, not at 3 AM.
// Every key is optional — the local server runs on defaults alone.

const LOOPBACK_HOSTS = new Set(['127.0.0.1', 'localhost', '[::1]']);

/** An origin and nothing else: https anywhere, or plain http on loopback (local testing of the hosted SPA). */
function isAllowedOrigin(v: string): boolean {
	try {
		const u = new URL(v);
		const bare = v.replace(/\/+$/, '');
		return u.origin === bare && (u.protocol === 'https:' || (u.protocol === 'http:' && LOOPBACK_HOSTS.has(u.hostname)));
	} catch {
		return false;
	}
}

const schema = z.object({
	PORT: z.coerce.number().int().min(1).max(65535).optional(),
	HOST: z.string().min(1).optional(),
	MONSTER_WORK_HOME: z.string().min(1).optional(),
	/** The hosted SPA's origin — the only browser origin allowed to call this server cross-origin (ADR-0017). */
	APP_ORIGIN: z
		.string()
		.trim()
		.refine(isAllowedOrigin, 'APP_ORIGIN must be an https origin (or a loopback http origin for local testing)')
		.transform((v) => v.replace(/\/+$/, ''))
		.optional(),
	/** A test seam (like chief's CHIEF_NO_PROCESSOR): keeps the background processor from ever starting — never set it for a real run. */
	MONSTER_NO_PROCESSOR: z.enum(['1', 'true', '0', 'false']).optional(),
	/** A test seam: the built server also serves its pages (e2e only). Never set it for a real run — the UI lives at app.monster.work. */
	MONSTER_LOCAL_UI: z.enum(['1', 'true', '0', 'false']).optional(),
	/** Set by tests and e2e: the demo project does not seed. A real run ships with it. */
	MONSTER_NO_DEMO: z.enum(['1', 'true', '0', 'false']).optional(),
	/** A test seam (chief's CHIEF_FAKE_CHAT): the work-type process chat answers from a script — add-reviewer | invalid | plain. */
	MONSTER_FAKE_CHAT: z.enum(['add-reviewer', 'invalid', 'plain']).optional()
});

export interface MonsterEnv {
	/** Default 47190 — the port the Doorway, the launcher and the hosted SPA expect. */
	port: number;
	/** Default 127.0.0.1. Loopback only; hooks.server.ts refuses other Host headers anyway. */
	host: string;
	/** Default ~/.monster.work. Holds monster.db and items/<publicId>/. */
	home: string;
	dbPath: string;
	itemsDir: string;
	/** env.APP_ORIGIN, or null when no cross-origin access is allowed at all. */
	appOrigin: string | null;
	/** True when MONSTER_NO_PROCESSOR is set — the processor never starts (tests, smoke scripts). */
	noProcessor: boolean;
	/** MONSTER_FAKE_CHAT when set — the work-type process chat answers from a script (tests, smoke). */
	fakeChat: 'add-reviewer' | 'invalid' | 'plain' | null;
	/** True only when MONSTER_LOCAL_UI is set (e2e). The local server is API-only otherwise. */
	localUi: boolean;
	/** True when MONSTER_NO_DEMO is set — the demo project never seeds (tests, e2e). */
	noDemo: boolean;
}

/** Validate a raw environment (exported so tests can feed it fixtures). */
export function parseEnv(src: NodeJS.ProcessEnv): MonsterEnv {
	// An empty string ("PORT=" in a copied .env) means "unset", not "malformed".
	const clean = Object.fromEntries(Object.entries(src).filter(([, v]) => v !== undefined && v !== '')) as Record<
		string,
		string
	>;
	const parsed = schema.parse(clean);
	const home = parsed.MONSTER_WORK_HOME ?? path.join(os.homedir(), '.monster.work');
	return {
		port: parsed.PORT ?? 47190,
		host: parsed.HOST ?? '127.0.0.1',
		home,
		dbPath: path.join(home, 'monster.db'),
		itemsDir: path.join(home, 'items'),
		appOrigin: parsed.APP_ORIGIN ?? null,
		noProcessor: parsed.MONSTER_NO_PROCESSOR === '1' || parsed.MONSTER_NO_PROCESSOR === 'true',
		fakeChat: parsed.MONSTER_FAKE_CHAT ?? null,
		localUi: parsed.MONSTER_LOCAL_UI === '1' || parsed.MONSTER_LOCAL_UI === 'true',
		noDemo: parsed.MONSTER_NO_DEMO === '1' || parsed.MONSTER_NO_DEMO === 'true'
	};
}

export const env: MonsterEnv = parseEnv(process.env);
