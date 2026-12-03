import type {
	BoardCounts,
	CapabilityReport,
	ChatMessage,
	PiStatus,
	RunSummary,
	WorkItem,
	WorkItemDetail,
	WorkItemWithRun,
	ZeroshotProfile
} from '$lib/types';

// ——— Thin typed fetch wrappers for the REST endpoints ———
// Locally (adapter-node) the API is same-origin: no prefix, no token. In the hosted SPA
// (adapter-static) PUBLIC_API_ORIGIN names the local server and every call carries the pairing
// token from localStorage (ADR-0017); a 401 there means "pair again". Every non-2xx throws
// ApiError so callers can show `message` as-is.

export class ApiError extends Error {
	constructor(
		readonly status: number,
		message: string,
		readonly body: unknown
	) {
		super(message);
		this.name = 'ApiError';
	}
}

/** Where the hosted SPA keeps the pairing token. A local-machine secret for a local-machine threat model. */
export const TOKEN_STORAGE_KEY = 'monster.token';

/** Empty locally; the local server's origin in the static build. */
const PREFIX = (import.meta.env.PUBLIC_API_ORIGIN ?? '').replace(/\/+$/, '');
const isBrowser = typeof window !== 'undefined';

export interface RequestOptions {
	/** kit's load-event fetch during SSR (resolves relative URLs); the global fetch otherwise. */
	fetch?: typeof fetch;
	signal?: AbortSignal;
	/** False = never prompt for the pairing token on a 401 (background calls that would nag). Default true. */
	pair?: boolean;
}

export interface IntakeBody {
	title: string;
	spec: string;
	targetProject?: string;
	profile?: ZeroshotProfile;
}

export interface SettingsInfo {
	token: string;
	home: string;
	dbPath: string;
	itemsDir: string;
	port: number;
	appOrigin: string | null;
	zeroshotVersion: string | null;
	/** The in-process pi runtime's credential state (ADR-0020). */
	pi: PiStatus;
}

export function apiUrl(path: string): string {
	return PREFIX + path;
}

/** Where the local server lives from this page's point of view: the API prefix in the hosted SPA, this page's own origin locally. */
export function serverUrl(): string {
	return PREFIX || (isBrowser ? window.location.origin : 'http://127.0.0.1:5190');
}

export function pairingToken(): string | null {
	return isBrowser ? window.localStorage.getItem(TOKEN_STORAGE_KEY) : null;
}

function authHeaders(): Record<string, string> {
	const token = pairingToken();
	return token ? { 'x-monster-token': token } : {};
}

/**
 * The work-item chat stream. Locally it is same-origin and needs nothing; in the hosted SPA it is
 * cross-origin and EventSource cannot set a header, so that one route takes the pairing token as
 * `?token=` (see gate.ts tokenFromQuery for the tradeoff). Empty token -> no parameter.
 */
export function chatStreamUrl(publicId: string, opts: { prefix?: string; token?: string | null } = {}): string {
	const base = `${(opts.prefix ?? PREFIX).replace(/\/+$/, '')}/api/items/${encodeURIComponent(publicId)}/chat`;
	return opts.token ? `${base}?token=${encodeURIComponent(opts.token)}` : base;
}

/** The home conductor's stream — the hosted SPA's one other token-by-query route. */
export function homeStreamUrl(opts: { prefix?: string; token?: string | null } = {}): string {
	const base = `${(opts.prefix ?? PREFIX).replace(/\/+$/, '')}/api/home/chat`;
	return opts.token ? `${base}?token=${encodeURIComponent(opts.token)}` : base;
}

async function request<T>(path: string, init: RequestInit, opts: RequestOptions, allowPair: boolean): Promise<T> {
	const fetchImpl = opts.fetch ?? fetch;
	const headers = new Headers(init.headers);
	for (const [k, v] of Object.entries(authHeaders())) headers.set(k, v);
	const res = await fetchImpl(apiUrl(path), { ...init, headers, cache: 'no-store', signal: opts.signal });
	const text = await res.text();
	let body: unknown = null;
	try {
		body = text ? JSON.parse(text) : null;
	} catch {
		body = text;
	}

	// Hosted SPA only: a 401 is the one-time pairing moment (and the re-pair moment after a regenerate).
	if (res.status === 401 && allowPair && PREFIX && isBrowser) {
		const entered = window.prompt(
			'Pair with your local monster.work server.\nPaste the token from its Settings page (http://127.0.0.1:5190/settings).'
		);
		if (entered) {
			window.localStorage.setItem(TOKEN_STORAGE_KEY, entered.trim());
			return request<T>(path, init, opts, false);
		}
	}

	if (!res.ok) {
		const message =
			typeof body === 'object' && body && 'error' in body
				? String(body.error)
				: typeof body === 'object' && body && 'message' in body
					? String(body.message)
					: text || `${res.status} ${res.statusText}`;
		throw new ApiError(res.status, message, body);
	}
	return body as T;
}

const get = <T>(path: string, opts: RequestOptions) => request<T>(path, { method: 'GET' }, opts, opts.pair !== false);
const post = <T>(path: string, body: unknown, opts: RequestOptions) =>
	request<T>(
		path,
		{ method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body ?? {}) },
		opts,
		true
	);

export const api = {
	listItems: (opts: RequestOptions = {}) => get<{ items: WorkItemWithRun[] }>('/api/items', opts),
	item: (publicId: string, opts: RequestOptions = {}) =>
		get<WorkItemDetail>(`/api/items/${encodeURIComponent(publicId)}`, opts),
	createIntake: (body: IntakeBody, opts: RequestOptions = {}) => post<WorkItem>('/api/intake', body, opts),
	runItem: (publicId: string, opts: RequestOptions = {}) =>
		post<{ run: RunSummary; item: WorkItemDetail }>(`/api/items/${encodeURIComponent(publicId)}/run`, {}, opts),
	board: (opts: RequestOptions = {}) => get<BoardCounts>('/api/board', opts),
	sendMessage: (publicId: string, body: { text: string }, opts: RequestOptions = {}) =>
		post<{ message: ChatMessage }>(`/api/items/${encodeURIComponent(publicId)}/chat`, body, opts),
	stopChat: (publicId: string, opts: RequestOptions = {}) =>
		post<{ stopped: boolean }>(`/api/items/${encodeURIComponent(publicId)}/chat/stop`, {}, opts),
	/** The home conductor (chat-first homepage). */
	sendHomeMessage: (body: { text: string }, opts: RequestOptions = {}) =>
		post<{ message: ChatMessage }>('/api/home/chat', body, opts),
	stopHomeChat: (opts: RequestOptions = {}) => post<{ stopped: boolean }>('/api/home/chat/stop', {}, opts),
	grill: (body: { spec: string; title?: string }, opts: RequestOptions = {}) =>
		post<{ questions: string[] }>('/api/grill', body, opts),
	settings: (opts: RequestOptions = {}) => get<SettingsInfo>('/api/settings', opts),
	/** The system check; `fresh` bypasses the server's 30 s cache. */
	capabilities: (opts: RequestOptions & { fresh?: boolean } = {}) =>
		get<CapabilityReport>(`/api/capabilities${opts.fresh ? '?fresh=1' : ''}`, opts),
	regenerateToken: (opts: RequestOptions = {}) => post<{ token: string }>('/api/settings/token', {}, opts)
};
