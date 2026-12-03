import { json } from '@sveltejs/kit';

// ——— The three answers every route gives ———
// Kept in one place so a 404, a refusal (409) and a bad body (400) always read the same:
// `{ error }` with the reason in words, never a stack trace.

export const notFound = (what: string) => json({ error: `${what} not found` }, { status: 404 });

export const badRequest = (error: string) => json({ error }, { status: 400 });

/** The request was well-formed but the ledger refused it (a state that does not allow it). */
export const refused = (e: unknown) => json({ error: e instanceof Error ? e.message : String(e) }, { status: 409 });
