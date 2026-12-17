import type {
	BoardCounts,
	BoardItem,
	CapabilityReport,
	ChatMessage,
	DeliveryLevel,
	DeliveryResult,
	DemoState,
	DevServerState,
	DirectSessionRow,
	HarnessInfo,
	HomeSessionInfo,
	InboxResponse,
	ItemEvent,
	PiStatus,
	ProcessorState,
	ProjectWithInsights,
	RunLedgerEntry,
	LiveRun,
	RunEngine,
	RunLogTailPayload,
	SessionPage,
	WorkType,
	WorkTypeCard,
	WorkTypeChatTurn,
	WorkTypeGraphDetail,
	RunSummary,
	SearchResult,
	SfeAssignment,
	SfeJobInfo,
	SfeKind,
	SfeMap,
	SfeSummary,
	NotificationsState,
	ToolInfo,
	ToolsState,
	UiPresence,
	WorkItem,
	WorkItemDetail,
	ZeroshotProfile
} from '$lib/types';
import { inboxQuery } from './inbox-url';

// ——— Thin typed fetch wrappers for the REST endpoints ———
// Locally (adapter-node) the API is same-origin: no prefix, no token. In the hosted SPA
// (adapter-static) PUBLIC_API_ORIGIN names the local server and every call carries the pairing
// token from localStorage (ADR-0017). A 401 there means "pair again": request() throws
// ApiError(401, 'pair') and tells the shell, whose PairingGate takes the whole canvas until
// connectionState() says 'paired' again (gauntlet r4, A1/A2 — the window.prompt is gone). Every
// non-2xx throws ApiError so callers can show `message` as-is.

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

/** The window event a refused token raises: the shell re-probes and the pairing gate comes back. */
export const UNPAIRED_EVENT = 'monster:unpaired';

/** Empty locally; the local server's origin in the static build. Baked by vite.config.ts (define),
 * the same way ADAPTER is — SvelteKit's PUBLIC_ prefix feeds $env/*, not import.meta.env. */
const BUILD_PREFIX = (import.meta.env.PUBLIC_API_ORIGIN ?? '').replace(/\/+$/, '');
const isBrowser = typeof window !== 'undefined';

/** True for the hosted SPA build: every call is cross-origin and the pairing gate can render. Never true for the local server. */
export const isHosted = BUILD_PREFIX !== '';

/**
 * Test-only override of the API origin (documented in the r4 report): `?monster_api=<loopback
 * origin>` — or that key in sessionStorage — points a HOSTED build at another loopback address,
 * e.g. a closed port, to photograph the "server down" gate. Loopback origins only, so the pairing
 * token is never sent to any other machine; ignored unless the build is hosted.
 */
const OVERRIDE_KEY = 'monster_api';
const LOOPBACK_HOSTS: ReadonlySet<string> = new Set(['127.0.0.1', 'localhost', '[::1]']);

function overridePrefix(): string {
	if (!isBrowser || !isHosted) return '';
	const raw =
		new URLSearchParams(window.location.search).get(OVERRIDE_KEY) ?? window.sessionStorage.getItem(OVERRIDE_KEY);
	if (!raw) return '';
	try {
		const u = new URL(raw);
		return u.protocol === 'http:' && LOOPBACK_HOSTS.has(u.hostname) ? u.origin : '';
	} catch {
		return '';
	}
}

export interface RequestOptions {
	/** kit's load-event fetch during SSR (resolves relative URLs); the global fetch otherwise. */
	fetch?: typeof fetch;
	signal?: AbortSignal;
	/** True = tag the call as coming from this webapp (`x-monster-ui`) — the browser presence signal. */
	ui?: boolean;
}

/** One pasted image (base64, no data: URL prefix) going out with a chat message. */
export interface ImageAttachmentPayload {
	data: string;
	mimeType: 'image/png' | 'image/jpeg' | 'image/gif' | 'image/webp';
}

/** A text file pasted from the clipboard — the browser cannot give the server its path. */
export interface PastedFilePayload {
	name: string;
	content: string;
}

/** Any chat send: the words, plus optional attachments (pasted images, pasted text files, @-picked server paths). */
export interface ChatSendBody {
	text: string;
	images?: ImageAttachmentPayload[];
	files?: string[];
	pasted?: PastedFilePayload[];
}

/** One fuzzy hit from the @ panel's workspace search. */
export interface FileHit {
	path: string;
	abs: string;
	name: string;
	dir: string;
}

/** One entry of the @ panel's file explorer. */
export interface DirEntryPayload {
	name: string;
	kind: 'dir' | 'file';
	size: number | null;
}

export interface IntakeBody {
	title: string;
	spec: string;
	targetProject?: string;
	profile?: ZeroshotProfile;
	/** Anything beyond leave-local waits for an approval after a passing run. Default leave-local. */
	deliveryLevel?: DeliveryLevel;
	/** publicIds of open items this one waits on. */
	blockedBy?: string[];
	/** Manual SFE fields when the SFE tool is off (ignored by the server while the tool is on). */
	sfe?: { surface?: string | null; feature?: string | null; entity?: string | null };
}

/** What POST /api/sfe/assign answers: the previewed assignment or the map's names for manual picks. */
export interface SfeAssignResponse {
	enabled: boolean;
	assignment: SfeAssignment | null;
	map: SfeSummary;
	nodes: Array<{ id: string; kind: SfeKind; name: string }>;
	scanned: boolean;
	durationMs: number;
}

/** What GET/POST /api/projects/<id>/sfe answer. */
export interface ProjectSfeResponse {
	project: { id: number; name: string; path: string };
	summary: SfeSummary;
	map: SfeMap | null;
	/** The current/last background scan job for this project (queued, running, done or failed). */
	job?: SfeJobInfo | null;
	/** True when POST queued a background scan (202). */
	queued?: boolean;
	scanned?: boolean;
	durationMs?: number;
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

/** Where every call goes: the API prefix in the hosted SPA (or its test override), a plain path locally. */
export function apiPrefix(): string {
	return overridePrefix() || BUILD_PREFIX;
}

export function apiUrl(path: string): string {
	return apiPrefix() + path;
}

/** Where the local server lives from this page's point of view: the API prefix in the hosted SPA, this page's own origin locally. */
export function serverUrl(): string {
	return apiPrefix() || (isBrowser ? window.location.origin : 'http://127.0.0.1:47190');
}

/** The address the pairing gate tells the person to open for the token — the real server's, never a test override's. */
export function serverAddress(): string {
	return BUILD_PREFIX || 'http://127.0.0.1:47190';
}

export function pairingToken(): string | null {
	return isBrowser ? window.localStorage.getItem(TOKEN_STORAGE_KEY) : null;
}

export function authHeaders(ui: boolean): Record<string, string> {
	const token = pairingToken();
	return { ...(token ? { 'x-monster-token': token } : {}), ...(ui ? { 'x-monster-ui': '1' } : {}) };
}

// ——— The pairing gate's probe (J5) ———

/** What the hosted shell knows about its server. `probing` is the word before the first probe has an answer. */
export type ConnectionState = 'probing' | 'server-down' | 'unpaired' | 'paired';

/** The hosted shell before its first probe answers: nothing has been asked yet. */
export const PROBING: ConnectionProbe = { state: 'probing', detail: null };

/** The local build, which is its own server: paired by construction, never probed. */
export const PAIRED_LOCAL: ConnectionProbe = { state: 'paired', detail: null };

/** What the hosted SPA knows about its server, in one word plus why. */
export interface ConnectionProbe {
	state: ConnectionState;
	/** Why it is unpaired: the stored or entered token was refused, or the server does not allow this app's origin. Null otherwise. */
	detail: 'wrong-token' | 'origin' | null;
}

export const PROBE_TIMEOUT_MS = 2500;

export interface ProbeOptions {
	/** The API origin to probe; defaults to this build's (or its test override's). Empty = the local server: always paired. */
	prefix?: string;
	/** The token to try; defaults to the stored one. */
	token?: string | null;
	fetchImpl?: typeof fetch;
	timeoutMs?: number;
}

/** A promise that gives up after `ms` — whether or not the fetch honours an AbortSignal. */
function within<T>(p: Promise<T>, ms: number): Promise<T> {
	return new Promise<T>((resolve, reject) => {
		const t = setTimeout(() => reject(new Error('probe timed out')), ms);
		p.then(
			(v) => {
				clearTimeout(t);
				resolve(v);
			},
			(e) => {
				clearTimeout(t);
				reject(e);
			}
		);
	});
}

/**
 * Is the local server there, and does it accept this page? Locally (no prefix) it is always
 * 'paired' and no gate ever renders. In the hosted SPA: GET /healthz under 2.5 s — a throw, a
 * timeout or a non-2xx is 'server-down'; then ONE authed GET /api/settings — 2xx is 'paired',
 * 401 is 'unpaired' (the token is missing or refused), and a refusal this page cannot read
 * (403 without CORS headers, which the browser reports as a failed fetch) is 'unpaired' with the
 * origin named as the reason.
 */
export async function probeConnection(opts: ProbeOptions = {}): Promise<ConnectionProbe> {
	const prefix = opts.prefix ?? apiPrefix();
	if (!prefix) return { state: 'paired', detail: null };
	const fetchImpl = opts.fetchImpl ?? fetch;
	const ms = opts.timeoutMs ?? PROBE_TIMEOUT_MS;
	const token = opts.token === undefined ? pairingToken() : opts.token;
	const probe = { cache: 'no-store' } as RequestInit;
	try {
		const health = await within(fetchImpl(`${prefix}/healthz`, probe), ms);
		if (!health.ok) return { state: 'server-down', detail: null };
	} catch {
		return { state: 'server-down', detail: null };
	}
	try {
		const res = await within(
			fetchImpl(`${prefix}/api/settings`, { ...probe, headers: token ? { 'x-monster-token': token } : {} }),
			ms
		);
		if (res.ok) return { state: 'paired', detail: null };
		if (res.status === 401) return { state: 'unpaired', detail: token ? 'wrong-token' : null };
		if (res.status === 403) return { state: 'unpaired', detail: 'origin' };
		return { state: 'server-down', detail: null };
	} catch {
		// reachable (healthz answered) but this page may not read an answer: the origin is refused
		return { state: 'unpaired', detail: 'origin' };
	}
}

/** The one word, once the probe has answered. Before that the shell reads a `connectionTracker()`, which is 'probing' until its first result. */
export async function connectionState(opts: ProbeOptions = {}): Promise<ConnectionState> {
	return (await probeConnection(opts)).state;
}

/** The shell's view of its server: the latest probe, readable synchronously — 'probing' before the first result. */
export interface ConnectionTracker {
	readonly probe: ConnectionProbe;
	readonly state: ConnectionState;
	/**
	 * Probe now. Without a token (the shell's focus, 15 s and storage re-probes) it joins a probe
	 * that is already in flight; with an entered token it always runs, so the answer is about THAT token.
	 */
	probeNow(token?: string | null): Promise<ConnectionProbe>;
}

export interface TrackerOptions extends ProbeOptions {
	/** Called with every new probe, in order — the shell mirrors it into its state. */
	onChange?: (probe: ConnectionProbe) => void;
}

/**
 * One probe at a time, and one word to branch on before any of them has answered: `state` is
 * 'probing' until the first result, then whatever the latest probe said. A healthz fetch that
 * throws (a TypeError — which is also what a denied local-network permission looks like) is
 * 'server-down', so the server-down copy is what that person reads.
 */
export function connectionTracker(opts: TrackerOptions = {}): ConnectionTracker {
	const { onChange, ...probeOpts } = opts;
	let current: ConnectionProbe = PROBING;
	let inFlight: Promise<ConnectionProbe> | null = null;

	const start = (token: string | null | undefined): Promise<ConnectionProbe> => {
		const p: Promise<ConnectionProbe> = probeConnection({ ...probeOpts, token })
			.catch((): ConnectionProbe => ({ state: 'server-down', detail: null }))
			.then((r) => {
				if (inFlight === p) inFlight = null;
				current = r;
				onChange?.(r);
				return r;
			});
		inFlight = p;
		return p;
	};

	return {
		get probe() {
			return current;
		},
		get state() {
			return current.state;
		},
		probeNow(token?: string | null) {
			if (token === undefined && inFlight) return inFlight;
			return start(token);
		}
	};
}

// ——— Liveness ———

/** What GET /healthz says: up or not, which service answered, and the ledger's schema version. */
export interface HealthInfo {
	status: string;
	service: string;
	schema: number;
}

/**
 * The public liveness bit — no token, nothing but status, service and the schema version. Sent
 * bare (no auth header) like the pairing probe sends it: a custom header would turn a public GET
 * into a preflight.
 */
export async function health(opts: RequestOptions = {}): Promise<HealthInfo> {
	const res = await (opts.fetch ?? fetch)(apiUrl('/healthz'), { cache: 'no-store', signal: opts.signal });
	if (!res.ok) throw new ApiError(res.status, `healthz answered ${res.status}`, null);
	return (await res.json()) as HealthInfo;
}

/**
 * The work-item chat stream. Locally it is same-origin and needs nothing; in the hosted SPA it is
 * cross-origin and EventSource cannot set a header, so that one route takes the pairing token as
 * `?token=` (see gate.ts tokenFromQuery for the tradeoff). Empty token -> no parameter.
 */
export function chatStreamUrl(publicId: string, opts: { prefix?: string; token?: string | null } = {}): string {
	const base = `${(opts.prefix ?? apiPrefix()).replace(/\/+$/, '')}/api/items/${encodeURIComponent(publicId)}/chat`;
	return opts.token ? `${base}?token=${encodeURIComponent(opts.token)}` : base;
}

/** The home conductor's stream — the hosted SPA's one other token-by-query route. */
export function homeStreamUrl(opts: { prefix?: string; token?: string | null } = {}): string {
	const base = `${(opts.prefix ?? apiPrefix()).replace(/\/+$/, '')}/api/home/chat`;
	return opts.token ? `${base}?token=${encodeURIComponent(opts.token)}` : base;
}

/** One direct session's stream — same wire as the home chat, per session key (the workbench). */
export function directStreamUrl(key: string, opts: { prefix?: string; token?: string | null } = {}): string {
	const base = `${(opts.prefix ?? apiPrefix()).replace(/\/+$/, '')}/api/direct/sessions/${encodeURIComponent(key)}/chat`;
	return opts.token ? `${base}?token=${encodeURIComponent(opts.token)}` : base;
}

async function request<T>(path: string, init: RequestInit, opts: RequestOptions): Promise<T> {
	const fetchImpl = opts.fetch ?? fetch;
	const headers = new Headers(init.headers);
	for (const [k, v] of Object.entries(authHeaders(opts.ui === true))) headers.set(k, v);
	const res = await fetchImpl(apiUrl(path), { ...init, headers, cache: 'no-store', signal: opts.signal });
	const text = await res.text();
	let body: unknown = null;
	try {
		body = text ? JSON.parse(text) : null;
	} catch {
		body = text;
	}

	if (res.status === 401) {
		// The hosted SPA's one refusal that is not an error page: the shell's pairing gate takes over.
		if (isBrowser && isHosted) window.dispatchEvent(new CustomEvent(UNPAIRED_EVENT));
		throw new ApiError(401, 'pair', body);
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

const get = <T>(path: string, opts: RequestOptions) => request<T>(path, { method: 'GET' }, opts);
const post = <T>(path: string, body: unknown, opts: RequestOptions) =>
	request<T>(
		path,
		{ method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body ?? {}) },
		opts
	);
const put = <T>(path: string, body: unknown, opts: RequestOptions) =>
	request<T>(
		path,
		{ method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body ?? {}) },
		opts
	);
const patch = <T>(path: string, body: unknown, opts: RequestOptions) =>
	request<T>(
		path,
		{ method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body ?? {}) },
		opts
	);
/** The raw text a preview document needs — same auth headers, no JSON expectation. */
const rawText = async (path: string, opts: RequestOptions): Promise<string> => {
	const fetchImpl = opts.fetch ?? fetch;
	const res = await fetchImpl(apiUrl(path), {
		headers: authHeaders(opts.ui === true),
		cache: 'no-store',
		signal: opts.signal
	});
	if (!res.ok) throw new ApiError(res.status, await res.text().catch(() => `${res.status} ${res.statusText}`), null);
	return res.text();
};

const encode = encodeURIComponent;

const itemPath = (publicId: string) => `/api/items/${encode(publicId)}`;

export interface InboxQuery {
	tab?: string;
	/** An exact target path; scopes items, tabs, counts and the feed. */
	project?: string | null;
	/** The feed's cursor: the last event id this page holds. */
	since?: number | null;
}

/** The query string of an /api/inbox call — the same state the Inbox page keeps in its URL. */
export function inboxSearch(q: InboxQuery): string {
	const p = new URLSearchParams(inboxQuery(q).slice(1));
	if (q.since) p.set('since', String(q.since));
	const s = p.toString();
	return s ? `?${s}` : '';
}

export const api = {
	/** Every live item as the Inbox sees it; `status` takes a tab name (urgent, errors, open, …) or an exact status. */
	listItems: (opts: RequestOptions & { status?: string; project?: string } = {}) =>
		get<{ items: BoardItem[] }>(
			`/api/items${opts.status || opts.project ? `?${new URLSearchParams({ ...(opts.status ? { status: opts.status } : {}), ...(opts.project ? { project: opts.project } : {}) })}` : ''}`,
			opts
		),
	item: (publicId: string, opts: RequestOptions = {}) => get<WorkItemDetail>(itemPath(publicId), opts),
	createIntake: (body: IntakeBody, opts: RequestOptions = {}) => post<WorkItem>('/api/intake', body, opts),
	runItem: (publicId: string, opts: RequestOptions = {}) =>
		post<{ run: RunSummary; item: WorkItemDetail }>(`${itemPath(publicId)}/run`, {}, opts),
	board: (opts: RequestOptions = {}) => get<BoardCounts>('/api/board', opts),
	/** The mailbox: one tab of items or the feed's events, with the tab bar's counts and the processor state. */
	inbox: (q: InboxQuery = {}, opts: RequestOptions = {}) => {
		const p = new URLSearchParams(inboxQuery(q).slice(1));
		if (q.since) p.set('since', String(q.since));
		const s = p.toString();
		return get<InboxResponse>(`/api/inbox${s ? `?${s}` : ''}`, { ui: true, ...opts });
	},
	processor: (opts: RequestOptions = {}) => get<ProcessorState>('/api/inbox/processor', opts),
	harness: (opts: RequestOptions = {}) => get<HarnessInfo>('/api/harness', opts),
	setProcessorRunning: (running: boolean, opts: RequestOptions = {}) =>
		post<ProcessorState>('/api/harness/processor', { running }, opts),
	presence: (opts: RequestOptions = {}) => get<UiPresence>('/api/presence', opts),
	/** The public liveness bit: status, service and the ledger's schema version. */
	health,
	search: (q: string, opts: RequestOptions = {}) =>
		get<SearchResult>(`/api/search?${new URLSearchParams({ q })}`, opts),
	/** The person's yes on a classification — the proposal's profile, or their manual pick. */
	classify: (publicId: string, body: { profile: ZeroshotProfile; targetProject?: string }, opts: RequestOptions = {}) =>
		post<{ item: WorkItemDetail }>(`${itemPath(publicId)}/classify`, body, opts),
	/** Classify right now and wait for the proposal. */
	propose: (publicId: string, opts: RequestOptions = {}) =>
		post<{ proposal: WorkItemDetail['proposal']; item: WorkItemDetail }>(`${itemPath(publicId)}/propose`, {}, opts),
	approve: (publicId: string, opts: RequestOptions = {}) =>
		post<{ item: WorkItemDetail; delivery: DeliveryResult | null }>(`${itemPath(publicId)}/approve`, {}, opts),
	reject: (publicId: string, note: string | undefined = undefined, opts: RequestOptions = {}) =>
		post<{ item: WorkItemDetail }>(`${itemPath(publicId)}/reject`, note ? { note } : {}, opts),
	setDelivery: (publicId: string, level: DeliveryLevel, opts: RequestOptions = {}) =>
		post<{ item: WorkItemDetail }>(`${itemPath(publicId)}/delivery`, { level }, opts),
	setBlockedBy: (publicId: string, blockedBy: string[], opts: RequestOptions = {}) =>
		post<{ item: WorkItemDetail }>(`${itemPath(publicId)}/blocked-by`, { blockedBy }, opts),
	/** Close an item: status dropped (the Closed tab). */
	dropItem: (publicId: string, opts: RequestOptions = {}) =>
		post<{ item: WorkItemDetail }>(`${itemPath(publicId)}/drop`, {}, opts),
	/** An operator note — lands in the feed and re-flags the item unread. */
	addNote: (publicId: string, text: string, opts: RequestOptions = {}) =>
		post<{ event: ItemEvent; item: WorkItemDetail }>(`${itemPath(publicId)}/note`, { text }, opts),
	sendMessage: (publicId: string, body: ChatSendBody, opts: RequestOptions = {}) =>
		post<{ message: ChatMessage }>(`${itemPath(publicId)}/chat`, body, opts),
	stopChat: (publicId: string, opts: RequestOptions = {}) =>
		post<{ stopped: boolean }>(`${itemPath(publicId)}/chat/stop`, {}, opts),
	/** The home conductor (chat-first homepage). */
	sendHomeMessage: (body: ChatSendBody, opts: RequestOptions = {}) =>
		post<{ message: ChatMessage }>('/api/home/chat', body, opts),
	/** The project registry with per-project insights (the /projects table). */
	projects: (opts: RequestOptions = {}) => get<{ projects: ProjectWithInsights[] }>('/api/projects', opts),
	/** The @ panel's fuzzy search over a workspace: ?root=&q=. */
	searchFiles: (root: string, q: string, opts: RequestOptions = {}) =>
		get<{ root: string; hits: FileHit[] }>(
			`/api/files/search?root=${encodeURIComponent(root)}&q=${encodeURIComponent(q)}`,
			opts
		),
	/** The @ panel's file explorer: one directory listing, dirs first. */
	listFiles: (path: string, opts: RequestOptions = {}) =>
		get<{ path: string; entries: DirEntryPayload[] }>(`/api/files/list?path=${encodeURIComponent(path)}`, opts),
	/** Register a folder for work: an existing directory, a unique path, a name. */
	registerProject: (body: { name: string; path: string }, opts: RequestOptions = {}) =>
		post<{ project: ProjectWithInsights }>('/api/projects', body, opts),
	deleteProject: (id: number, opts: RequestOptions = {}) =>
		request<{ ok: true }>('/api/projects/' + id, { method: 'DELETE' }, opts),
	/** Open the OS's own folder dialog on this machine; null when closed without a choice. */
	pickFolder: (opts: RequestOptions = {}) => post<{ picked: string | null }>('/api/projects/pick', {}, opts),
	/** Every run across every work item — the /runs ledger. */
	runs: (opts: RequestOptions = {}) => get<{ runs: RunLedgerEntry[] }>('/api/runs', opts),
	/** A run's worker log tail (the accordion's log section; one line per worker action). */
	runLogs: (id: number, tail = 60, opts: RequestOptions = {}) =>
		get<RunLogTailPayload>(`/api/runs/${id}/logs?tail=${tail}`, opts),
	/** Gracefully stop one run (`zeroshot stop <runId>` — the Chief's own stop path). */
	runStop: (id: number, opts: RequestOptions = {}) => post<{ stopped: boolean }>(`/api/runs/${id}/stop`, {}, opts),
	/** The clusters actually running right now — the reopen modal's data. */
	inflight: (opts: RequestOptions = {}) => get<{ runs: LiveRun[] }>('/api/inflight', opts),
	/** A work item's run list plus the selected run's raw session transcript. */
	session: (publicId: string, runId?: number, opts: RequestOptions = {}) =>
		get<SessionPage>(`/api/session/${publicId}${runId ? `?run=${runId}` : ''}`, opts),
	/** The work types with their settings, effective cluster config and graph facts. */
	workTypes: (opts: RequestOptions = {}) => get<{ types: WorkTypeCard[] }>('/api/work-types', opts),
	/** Save one work type's controls (settings and/or cluster config override). The route is PUT-only. */
	saveWorkType: (
		slug: string,
		body: {
			engine?: RunEngine;
			deliveryLevel?: string;
			autoRun?: boolean;
			timeoutMinutes?: number;
			autoConfirm?: boolean;
			/** This type's pi model (`provider/id`) — null is the "Default (…)" option, inherits. */
			model?: string | null;
			config?: unknown;
			resetConfig?: boolean;
		},
		opts: RequestOptions = {}
	) => put<{ type: WorkType }>('/api/work-types/' + slug, body, opts),
	/** One work type's graph page payload: versions, pele SVGs, the pending draft, the chat. */
	workTypeDetail: (slug: string, version?: number, opts: RequestOptions = {}) =>
		get<{ detail: WorkTypeGraphDetail; type: WorkType; defaultModel: string | null }>(
			`/api/work-types/${slug}${version ? `?v=${version}` : ''}`,
			opts
		),
	/** One process-chat turn: a change comes back as a draft, never applied by itself. */
	workTypeChat: (slug: string, message: string, images?: ImageAttachmentPayload[], opts: RequestOptions = {}) =>
		post<{ ok: true } & WorkTypeChatTurn>(
			'/api/work-types/' + slug + '/chat',
			{ message, ...(images && images.length > 0 ? { images } : {}) },
			opts
		),
	/** The draft decision: approve makes the next version active; discard keeps the current graph. */
	decideWorkTypeDraft: (
		slug: string,
		body: { draftId: number; decision: 'approve' | 'discard' },
		opts: RequestOptions = {}
	) => post<{ ok: true }>('/api/work-types/' + slug + '/draft', body, opts),
	stopHomeChat: (opts: RequestOptions = {}) => post<{ stopped: boolean }>('/api/home/chat/stop', {}, opts),
	/** Every conductor conversation — the Sessions drawer and the /sessions table. */
	homeSessions: (opts: RequestOptions = {}) => get<{ sessions: HomeSessionInfo[] }>('/api/home/sessions', opts),
	/** Point the conductor at another session ({ path }) or start a blank one ({ fresh: true }). */
	activateHomeSession: (body: { path?: string; fresh?: boolean }, opts: RequestOptions = {}) =>
		post<{ active: { path: string | null } }>('/api/home/sessions/activate', body, opts),
	grill: (body: { spec: string; title?: string; targetProject?: string }, opts: RequestOptions = {}) =>
		post<{ questions: string[] }>('/api/grill', body, opts),
	// ——— the Tools tab + the SFE composition tool (2026-12-15) ———
	tools: (opts: RequestOptions = {}) => get<ToolsState>('/api/tools', opts),
	setToolEnabled: (key: string, enabled: boolean, opts: RequestOptions = {}) =>
		patch<{ tool: ToolInfo; queued?: number }>(`/api/tools/${encodeURIComponent(key)}`, { enabled }, opts),
	/** One project's composition map (GET reads the file; POST scans on demand now). */
	projectSfe: (id: number, opts: RequestOptions = {}) => get<ProjectSfeResponse>(`/api/projects/${id}/sfe`, opts),
	scanProjectSfe: (id: number, opts: RequestOptions = {}) =>
		post<ProjectSfeResponse>(`/api/projects/${id}/sfe`, {}, opts),
	/** Preview the SFE assignment for a potential item (or the map's node names when the tool is off). */
	assignSfe: (body: { targetProject: string; title?: string; spec?: string }, opts: RequestOptions = {}) =>
		post<SfeAssignResponse>('/api/sfe/assign', body, opts),
	/** The sidebar notification tray: recent notifications, unread count, active scan jobs. */
	notifications: (opts: RequestOptions = {}) => get<NotificationsState>('/api/notifications', opts),
	markNotificationsRead: (body: { all?: boolean; id?: number }, opts: RequestOptions = {}) =>
		post<{ notifications: NotificationsState['notifications']; unread: number }>('/api/notifications/read', body, opts),
	// ——— the direct | managed workbench ———
	listDirectSessions: (projectId: number, opts: RequestOptions = {}) =>
		get<{ sessions: DirectSessionRow[] }>(`/api/direct/sessions?projectId=${projectId}`, opts),
	directSession: (key: string, opts: RequestOptions = {}) =>
		get<{ session: { key: string; title: string; sessionFile: string | null } }>(
			`/api/direct/sessions/${encodeURIComponent(key)}`,
			opts
		),
	createDirectSession: (body: { projectId: number; title?: string }, opts: RequestOptions = {}) =>
		post<{ session: DirectSessionRow }>('/api/direct/sessions', body, opts),
	renameDirectSession: (body: { key: string; title: string }, opts: RequestOptions = {}) =>
		patch<{ session: DirectSessionRow }>('/api/direct/sessions', body, opts),
	deleteDirectSession: (key: string, opts: RequestOptions = {}) =>
		request<{ ok: boolean }>(`/api/direct/sessions?key=${encodeURIComponent(key)}`, { method: 'DELETE' }, opts),
	sendDirectMessage: (key: string, body: ChatSendBody, opts: RequestOptions = {}) =>
		post<{ message: ChatMessage }>(`/api/direct/sessions/${key}/chat`, body, opts),
	runChat: (id: number, opts: RequestOptions = {}) =>
		post<{ key: string; title: string; sessionFile: string; forked: boolean }>(`/api/runs/${id}/chat`, {}, opts),
	stopDirectTurn: (key: string, opts: RequestOptions = {}) =>
		post<{ stopped: boolean }>(`/api/direct/sessions/${key}/chat/stop`, {}, opts),
	devServer: (projectId: number, opts: RequestOptions = {}) =>
		get<DevServerState>(`/api/devserver?projectId=${projectId}`, opts),
	startDevServer: (projectId: number, opts: RequestOptions = {}) =>
		post<DevServerState>('/api/devserver', { projectId, action: 'start' }, opts),
	stopDevServer: (projectId: number, opts: RequestOptions = {}) =>
		post<DevServerState>('/api/devserver', { projectId, action: 'stop' }, opts),
	readProjectDoc: (projectId: number, path: string, opts: RequestOptions = {}) => {
		// The raw text comes back for the preview strip's renderer; the api wrapper expects JSON,
		// so this one fetches itself. rawText applies the API prefix itself — hand it a PATH, or
		// the hosted SPA builds origin+origin (the 2026-12-10 doubled-origin bug).
		return rawText(`/api/projects/${projectId}/docs?path=${encodeURIComponent(path)}`, opts);
	},
	updateProject: (id: number, body: { name?: string; devCommand?: string }, opts: RequestOptions = {}) =>
		put<{ id: number; name: string; path: string; devCommand: string | null }>(`/api/projects/${id}`, body, opts),
	directModeAccess: (opts: RequestOptions = {}) =>
		get<{ directModeAccess: 'full' | 'files' | 'off' }>('/api/settings/access', opts),
	setDirectModeAccess: (directModeAccess: 'full' | 'files' | 'off', opts: RequestOptions = {}) =>
		patch<{ directModeAccess: 'full' | 'files' | 'off' }>('/api/settings/access', { directModeAccess }, opts),
	/** How many zeroshot clusters may run at once (Settings → Agent). 1 = one run owns the tree. */
	concurrency: (opts: RequestOptions = {}) =>
		get<{ maxConcurrentRuns: number; running: number }>('/api/settings/concurrency', opts),
	setConcurrency: (maxConcurrentRuns: number, opts: RequestOptions = {}) =>
		put<{ maxConcurrentRuns: number; running: number }>('/api/settings/concurrency', { maxConcurrentRuns }, opts),
	/** The agent's default model: the stored pick plus the models pi can run on this machine. */
	agentModel: (opts: RequestOptions = {}) =>
		get<{
			defaultModel: string | null;
			models: { id: string; available: boolean }[];
			known: number;
			error: string | null;
		}>('/api/settings/model', opts),
	/** Store the default — null is the "pi default (no override)" empty option. */
	setAgentModel: (defaultModel: string | null, opts: RequestOptions = {}) =>
		put<{ defaultModel: string | null }>('/api/settings/model', { defaultModel }, opts),
	resumeRun: (runId: number, prompt: string, opts: RequestOptions = {}) =>
		post<{ ok: boolean; runId: string }>(`/api/runs/${runId}/resume`, { prompt }, opts),
	steer: (publicId: string, body: { note: string } | { clear: true }, opts: RequestOptions = {}) =>
		post<{ ok: boolean; note: string | null }>(`${itemPath(publicId)}/steer`, body, opts),
	settings: (opts: RequestOptions = {}) => get<SettingsInfo>('/api/settings', opts),
	/** The system check; `fresh` bypasses the server's 30 s cache. */
	capabilities: (opts: RequestOptions & { fresh?: boolean } = {}) =>
		get<CapabilityReport>(`/api/capabilities${opts.fresh ? '?fresh=1' : ''}`, opts),
	regenerateToken: (opts: RequestOptions = {}) => post<{ token: string }>('/api/settings/token', {}, opts),
	/** The demo project's state (Settings → Demo): seeded, visible, and where its folder lives. */
	demoState: (opts: RequestOptions = {}) => get<DemoState>('/api/demo', opts),
	setDemoVisible: (visible: boolean, opts: RequestOptions = {}) => post<DemoState>('/api/demo', { visible }, opts)
};
