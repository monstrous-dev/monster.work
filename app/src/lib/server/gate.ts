import { tokenMatches } from '$lib/server/pairing';

// ——— The W3 seam's decision table (ADR-0017) ———
// Pure, so hooks.server.ts stays thin and the rules are unit-tested without a server.
//
// Every request:   Host must be the loopback origin of this server      -> else 421
// No Origin:       a same-origin local request (curl, a pi session)     -> passes untouched
// With an Origin:  it must equal APP_ORIGIN                             -> else 403
//                  OPTIONS preflight from that origin                   -> answered, never token-checked
//                  anything else needs the pairing token                -> else 401
// /healthz is the one exception: the liveness bit is public (the Doorway probes it cross-origin).

export interface GateInput {
	method: string;
	path: string;
	host: string | null;
	origin: string | null;
	token: string | null;
	/** env.APP_ORIGIN — null when no cross-origin access is allowed at all. */
	appOrigin: string | null;
	/** env.PORT — the only port a loopback Host may name. */
	port: number;
	/** The stored pairing token; only consulted when a browser origin is in play. */
	expectedToken: string | null;
}

export type GateDecision =
	| { kind: 'pass' }
	| { kind: 'public' }
	| { kind: 'preflight'; origin: string }
	| { kind: 'cors'; origin: string }
	| { kind: 'reject'; status: 401 | 403 | 421; readable: boolean; error: string };

/** Paths whose responses any origin may read: liveness only, no app data. */
export const PUBLIC_PATHS: ReadonlySet<string> = new Set(['/healthz']);

/** `127.0.0.1:<port>` or `localhost:<port>` — exactly the two loopback spellings, nothing else. */
export function isLoopbackHost(host: string | null, port: number): boolean {
	if (!host) return false;
	return host === `127.0.0.1:${port}` || host === `localhost:${port}`;
}

export function gateRequest(i: GateInput): GateDecision {
	if (!isLoopbackHost(i.host, i.port)) {
		return {
			kind: 'reject',
			status: 421,
			readable: false,
			error: 'misdirected request: Host must be the loopback origin of this server'
		};
	}
	if (PUBLIC_PATHS.has(i.path)) return { kind: 'public' };
	if (i.origin === null) return { kind: 'pass' };
	if (i.appOrigin === null || i.origin !== i.appOrigin) {
		return { kind: 'reject', status: 403, readable: false, error: 'origin not allowed' };
	}
	if (i.method === 'OPTIONS') return { kind: 'preflight', origin: i.origin };
	if (!tokenMatches(i.token, i.expectedToken)) {
		return { kind: 'reject', status: 401, readable: true, error: 'pairing token missing or invalid' };
	}
	return { kind: 'cors', origin: i.origin };
}
