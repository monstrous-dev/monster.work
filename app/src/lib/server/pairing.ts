import { randomUUID, timingSafeEqual } from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';
import { db } from '$lib/server/db';

// ——— The pairing token (ADR-0017) ———
// A static per-install secret generated at first boot, shown on /settings, sent by the hosted
// SPA as `x-monster-token`. It gates every browser-origin request on top of the Origin allowlist
// and the Host check; same-origin local traffic never needs it.

export const PAIRING_TOKEN_KEY = 'pairing_token';

/** The token, generating it on first boot. */
export function getPairingToken(database: DatabaseSync = db()): string {
	const row = database.prepare('SELECT value FROM settings WHERE key = ?').get(PAIRING_TOKEN_KEY) as
		{ value: string } | undefined;
	if (row) return row.value;
	const token = randomUUID();
	database.prepare('INSERT INTO settings (key, value) VALUES (?, ?)').run(PAIRING_TOKEN_KEY, token);
	return token;
}

/** True when a token is stored — reads only; never generates one (the system check must not create state). */
export function hasPairingToken(database: DatabaseSync = db()): boolean {
	return database.prepare('SELECT 1 FROM settings WHERE key = ?').get(PAIRING_TOKEN_KEY) !== undefined;
}

/** Replace the token; the old one stops working at once (every paired SPA gets a 401). */
export function regeneratePairingToken(database: DatabaseSync = db()): string {
	const token = randomUUID();
	database
		.prepare(
			`INSERT INTO settings (key, value) VALUES (?, ?)
		 ON CONFLICT(key) DO UPDATE SET value = excluded.value`
		)
		.run(PAIRING_TOKEN_KEY, token);
	return token;
}

/** Constant-time comparison — a browser-origin caller must not learn the token by timing. */
export function tokenMatches(presented: string | null | undefined, expected: string | null | undefined): boolean {
	if (!presented || !expected) return false;
	const a = Buffer.from(presented);
	const b = Buffer.from(expected);
	return a.length === b.length && timingSafeEqual(a, b);
}
