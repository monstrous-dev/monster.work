import { tokenMatches } from '$lib/server/pairing';

// ——— The W3 seam's decision table (ADR-0017) ———
// Pure, so hooks.server.ts stays thin and the rules are unit-tested without a server.
//
// Every request:   Host must be the loopback origin of this server      -> else 421
// No Origin:       a same-origin local request (curl, a pi session)     -> passes untouched
// Same origin:     Origin == http://<this loopback host> — the app's own  -> passes untouched
//                  page in a browser (a same-origin POST carries an Origin)
// With an Origin:  it must equal APP_ORIGIN                             -> else 403
//                  OPTIONS preflight from that origin                   -> answered, never token-checked
//                  anything else needs the pairing token                -> else 401
//                  (the one exception: the chat stream's ?token=, below)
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
	/** True in dev and e2e only; the built server serves no pages, so the UI lives at the hosted app. */
	localUi: boolean;
}

export type GateDecision =
	| { kind: 'pass' }
	| { kind: 'public' }
	| { kind: 'preflight'; origin: string }
	| { kind: 'cors'; origin: string }
	| { kind: 'no-ui' }
	| { kind: 'reject'; status: 401 | 403 | 421; readable: boolean; error: string };

/** Paths whose responses any origin may read: liveness only, no app data. */
export const PUBLIC_PATHS: ReadonlySet<string> = new Set(['/healthz']);

/** The only paths the local server answers: the REST API and the liveness probe. Everything else is UI, and the UI lives at app.monster.work. */
export function isApiPath(path: string): boolean {
	return path === '/healthz' || path === '/api' || path.startsWith('/api/');
}

/** `127.0.0.1:<port>` or `localhost:<port>` — exactly the two loopback spellings, nothing else. */
export function isLoopbackHost(host: string | null, port: number): boolean {
	if (!host) return false;
	return host === `127.0.0.1:${port}` || host === `localhost:${port}`;
}

/**
 * The server's own origin, exactly as a browser spells it on a same-origin request. Only the
 * plain-http spelling: this server is loopback http, so an https lookalike is not same-origin.
 */
export function isSameOrigin(origin: string | null, host: string | null): boolean {
	return origin !== null && host !== null && origin === `http://${host}`;
}

/**
 * The ONE route that may carry the pairing token as a query parameter.
 *
 * Why: EventSource cannot set request headers, and the hosted SPA's chat panel needs the token on
 * the work-item stream. Tradeoff, accepted narrowly: a URL can leak into proxy logs, browser
 * extensions and history where a header cannot — so this is limited to a GET of exactly that
 * route, the Origin allowlist is checked first as for every request, the token is never logged by
 * this server, and every other route keeps the `x-monster-token` header only. The home chat's
 * stream (/api/home/chat) is the second and last route allowed the same narrow exception.
 */
export const SSE_STREAM_ROUTE =
	/^(?:\/api\/items\/[^/]+\/chat|\/api\/home\/chat|\/api\/direct\/sessions\/[a-f0-9]+\/chat)$/;

/** The query-string token when — and only when — the request is the SSE stream route. */
export function tokenFromQuery(method: string, pathname: string, searchParams: URLSearchParams): string | null {
	if (method !== 'GET' || !SSE_STREAM_ROUTE.test(pathname)) return null;
	return searchParams.get('token');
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
	// No local frontend (2026-12-08): pages redirect to the hosted app. Checked after the Host
	// rule so a non-loopback request keeps its 421 (DNS-rebinding protection), and before the
	// public-path rule so /healthz — an API path anyway — stays public in the normal order.
	if (!i.localUi && !isApiPath(i.path)) return { kind: 'no-ui' };
	if (PUBLIC_PATHS.has(i.path)) return { kind: 'public' };
	// Same-origin (no Origin at all, or the server's own loopback origin): not cross-origin traffic.
	if (i.origin === null || isSameOrigin(i.origin, i.host)) return { kind: 'pass' };
	if (i.appOrigin === null || i.origin !== i.appOrigin) {
		return { kind: 'reject', status: 403, readable: false, error: 'origin not allowed' };
	}
	if (i.method === 'OPTIONS') return { kind: 'preflight', origin: i.origin };
	if (!tokenMatches(i.token, i.expectedToken)) {
		return { kind: 'reject', status: 401, readable: true, error: 'pairing token missing or invalid' };
	}
	return { kind: 'cors', origin: i.origin };
}
