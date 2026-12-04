import { TOKEN_STORAGE_KEY } from '$lib/client/api';

// ——— One-click pairing (gauntlet r5, 1a/1b) ———
// The local server's Settings → Connection → "Open the web app" opens the hosted SPA with the
// pairing token in its URL FRAGMENT. A fragment is the one part of a URL a browser never sends to
// any server: it stays in this browser, out of every request, proxy log and Referer. So the token
// reaches the hosted page without a network hop carrying it. The page stores it, then takes it
// back out of the address bar.

/** Where the hosted SPA lives when a server does not name it — the one this project ships. */
export const DEFAULT_APP_ORIGIN = 'https://app.monster.work';

/**
 * The pairing token a URL fragment hands over — `#token=<value>`, also `#pair=<value>` — or null:
 * no fragment, no such key, or an empty value. Other parameters (`#token=abc&from=settings`) are
 * ignored. Pure: give it `location.hash`.
 */
export function tokenFromHash(hash: string): string | null {
	// location.hash is '' or starts with '#'; anything else is not a fragment.
	if (hash.charCodeAt(0) !== 35 /* # */) return null;
	const params = new URLSearchParams(hash.slice(1));
	const value = (params.get('token') ?? params.get('pair'))?.trim();
	return value ? value : null;
}

/** The hosted app's address with the token in its fragment — what "Open the web app" opens. */
export function webAppUrl(appOrigin: string | null | undefined, token: string): string {
	const origin = (appOrigin || DEFAULT_APP_ORIGIN).replace(/\/+$/, '');
	return `${origin}/#token=${encodeURIComponent(token)}`;
}

/** The three parts of a location this handoff reads and rewrites. */
export interface HandoffLocation {
	hash: string;
	pathname: string;
	search: string;
}

/** What the handoff needs from `history`: the entry's state, and the means to rewrite its URL. */
export interface HistoryLike {
	readonly state: unknown;
	replaceState(data: unknown, unused: string, url?: string | URL | null): void;
}

/**
 * Take the fragment out of the address bar WITHOUT touching the history entry: the same entry,
 * with its state exactly as the router wrote it. Not `null` — that would drop the router's
 * indices for this entry and break Back. (And not SvelteKit's own `replaceState`: during the first
 * mount the router is not ready for it, and later it would write the hashed URL back into the
 * entry.)
 */
export function stripFragment(hist: HistoryLike, loc: Pick<HandoffLocation, 'pathname' | 'search'>): void {
	hist.replaceState(hist.state, '', loc.pathname + loc.search);
}

/**
 * The handoff at boot: a token in the fragment is stored under TOKEN_STORAGE_KEY and the fragment
 * is stripped from the address bar (same path, same query, no new history entry). Returns the
 * stored token, or null when there was none — or when storage refused (private mode): the URL is
 * then left alone, so the token stays copyable from the address bar.
 */
export function takeHandoffToken(
	loc: HandoffLocation,
	store: Pick<Storage, 'setItem'>,
	strip: () => void
): string | null {
	const token = tokenFromHash(loc.hash);
	if (!token) return null;
	try {
		store.setItem(TOKEN_STORAGE_KEY, token);
	} catch {
		return null;
	}
	strip();
	return token;
}
