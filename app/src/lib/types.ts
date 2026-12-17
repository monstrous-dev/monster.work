// Shared between server and client — plain data shapes only, no node imports.

// ——— Statuses (the chief-parity vocabulary; ADR-0021 thin manager) ———

/**
 * Work-item statuses; the CHECK constraint in db.ts is generated from this list.
 *   captured     filed, not classified yet
 *   classifying  a classification proposal is out, or waits for a manual pick
 *   queued       classified, waiting for a run slot
 *   running      a zeroshot run is live
 *   review       awaiting the person's yes — a delivery beyond leave-local, or a run that paused for review
 *   done/failed  the run's verdict
 *   dropped      closed by hand
 */
export const STATUSES = [
	'captured',
	'classifying',
	'queued',
	'running',
	'review',
	'done',
	'failed',
	'dropped'
] as const;
export type WorkItemStatus = (typeof STATUSES)[number];

/** Run statuses in the ledger. An item's status mirrors its latest run once one exists. */
export const RUN_STATUSES = ['running', 'done', 'review', 'failed'] as const;
export type RunStatus = (typeof RUN_STATUSES)[number];

/**
 * What executes a work type's runs: the zeroshot CLI subprocess, or the app's embedded pi
 * runtime (one in-process session that walks the graph contract itself). Default 'zeroshot';
 * chore seeds 'pi' (the pi-native execution decision, 2026-12-17).
 */
export const RUN_ENGINES = ['zeroshot', 'pi'] as const;
export type RunEngine = (typeof RUN_ENGINES)[number];

/** How finished work leaves the machine (ADR-0008). `leave-local` needs no approval; every other level parks the item in `review` after a passing run. */
export const DELIVERY_LEVELS = ['leave-local', 'push', 'pr', 'ship'] as const;
export type DeliveryLevel = (typeof DELIVERY_LEVELS)[number];

/**
 * Named zeroshot profiles offered at intake (ADR-0021) — and the taxonomy the classifier picks
 * from, so one field is both chief's "archetype" and its zeroshot profile. `default` is zeroshot's
 * own default cluster config (no flag passed); the other names are the extension point — see zeroshot.ts.
 */
export const ZEROSHOT_PROFILES = ['default', 'bugfix', 'feature', 'chore'] as const;
export type ZeroshotProfile = (typeof ZEROSHOT_PROFILES)[number];

// ——— The feed (ADR-0010 + ADR-0012): milestones only ———

/**
 * What kind of Update an item_events row is: the steps and gates of the run (passed, failed,
 * awaiting-approval) plus operator notes. Capture, classification, queueing and run starts are
 * plumbing and never land here.
 */
export const ITEM_EVENT_KINDS = [
	'node-passed',
	'node-rejected',
	'repair',
	'awaiting-approval',
	'passed',
	'failed',
	'note'
] as const;
export type ItemEventKind = (typeof ITEM_EVENT_KINDS)[number];

/** An Update's text is never longer than this — recordEvent truncates at write. */
export const ITEM_EVENT_TEXT_MAX = 200;

export interface ItemEvent {
	id: number;
	workItemId: number;
	kind: ItemEventKind;
	/** ≤ ITEM_EVENT_TEXT_MAX characters. */
	text: string;
	createdAt: string;
}

/** One row of the feed: an Update plus the item it is about — and whether that item is still unread. */
export interface FeedEntry extends ItemEvent {
	publicId: string;
	title: string;
	status: WorkItemStatus;
	targetProject: string | null;
	unread: boolean;
}

// ——— Urgency (ADR-0010 as amended): urgent = needs your input, errors = went wrong ———

export const URGENT_REASONS = [
	'awaiting-approval',
	'needs-pick',
	'classifying-stalled',
	'blocked',
	'blocking'
] as const;
export type UrgentReason = (typeof URGENT_REASONS)[number];

export const ERROR_REASONS = ['run-failed', 'run-refused'] as const;
export type ErrorReason = (typeof ERROR_REASONS)[number];

/** The app-side receipt fields for a pi graph walk (pirun.ts). The CLI never sets them. */
export interface PiRunNodeOutcome {
	key: string;
	kind: string;
	label: 'pass' | 'reject';
	verdict?: string;
	exitCode?: number | null;
	sessionFile?: string | null;
	outputTail?: string;
	note?: string;
	loops?: number;
}

export interface PiRunWalkState {
	currentNode: string | null;
	loops: number;
	notes: string[];
	outcomes: PiRunNodeOutcome[];
	workerSessionId: string | null;
	workerSessionFile: string | null;
}

/** The item's phase while work is live or parked at a gate; null otherwise. */
export type ItemPhase = 'running' | 'awaiting-approval';

/** The subset of a zeroshot result receipt the app reads — tolerant, the CLI owns the shape. */
export interface ZeroshotReceipt {
	/** zeroshot v7 names it runId; older shapes said clusterId. */
	runId?: string;
	clusterId?: string;
	/** v7.0.1: "completed" | ... ; older shapes: "passed" | "failed" | ... */
	outcome?: string;
	status?: string;
	/** v7.0.1: "ok" on success. */
	code?: string;
	/** v7.0.1: "workflow_complete" on a clean finish. */
	kind?: string;
	summary?: string;
	result?: string;
	error?: string;
	/** Set by the app, never by zeroshot: why a pass-with-warning verdict was given (settlement miss). */
	warning?: string;
	/** Set by the app, never by zeroshot: the run's real token/cost totals (run-telemetry.ts). */
	telemetryUsage?: RunUsage;
	/** Set by the app, never by zeroshot: the pi graph walk's per-node outcomes (pirun.ts), in execution order. */
	nodes?: PiRunNodeOutcome[];
	/** Set by the app, never by zeroshot: the pi graph walk's state (currentNode while parked at the approval gate, loop count, notes, worker session). */
	graphWalk?: PiRunWalkState;
	[key: string]: unknown;
}

/** A run's real token usage and cost — with where the numbers came from, because that is what makes them trustworthy. */
export interface RunUsage {
	inputTokens: number;
	outputTokens: number;
	cacheReadInputTokens: number;
	cacheCreationInputTokens: number;
	totalCostUsd: number;
	/** Counted provider calls (zeroshot TOKEN_USAGE records, or message windows in the run's pi event stream). */
	count: number;
	/** 'zeroshot-artifact': zeroshot's own telemetry totals; 'ledger-events': the app's aggregation of the run's pi event stream. */
	source: 'zeroshot-artifact' | 'ledger-events';
	/** The corrected telemetry file the app wrote beside zeroshot's all-zero artifact (ledger-events path only). */
	artifact?: string;
}

export interface WorkItem {
	id: number;
	publicId: string;
	title: string;
	spec: string;
	targetProject: string | null;
	/** The named zeroshot profile the item runs with; null (or `default`) = zeroshot's own default. */
	profile: ZeroshotProfile | null;
	status: WorkItemStatus;
	runId: string | null;
	/** Chosen at intake or from chat; anything beyond leave-local waits for an approval after a passing run. */
	deliveryLevel: DeliveryLevel;
	/** Why the last run ended without a pass, a refusal, or a gate decision — plain words; null when nothing to say. */
	lastRunNote: string | null;
	/** Mailbox semantics: set when the item was last viewed, cleared by every new Update. Null = unread. */
	readAt: string | null;
	/** The hamster-notes recap (ADR-0014), written when a run settles. */
	recap: string | null;
	/** publicIds of the open items this one waits on. */
	deliverySet: boolean;
	/** The graph version the item was pinned to at queue time (schema v7); null = follow the type's active graph. */
	graphVersionId: number | null;
	/** Schema v10 — the fork of this item's conversation in pi's native project store, written once at the done gate. */
	handoffSessionFile: string | null;
	/** Schema v12 — the composition node the item is attached to (Surface · Core Feature · Entity); null until assigned. */
	sfe: SfeAssignment | null;
	blockedBy: string[];
	createdAt: string;
	updatedAt: string;
}

/** A run with its receipt boiled down to what the UI shows. */
export interface RunSummary {
	id: number;
	workItemId: number;
	runId: string | null;
	status: RunStatus;
	summary: string | null;
	error: string | null;
	startedAt: string;
	finishedAt: string | null;
	/** The parsed zeroshot receipt, for the ledger's readable block. */
	receipt: ZeroshotReceipt | null;
	/** The run's zsresult receipt artifact on disk (items/<publicId>/run-<id>.zsresult.json); null when the item is unknown. */
	artifactPath: string | null;
	/** Real tokens/cost per run (the receipt's telemetryUsage); null when nothing was captured. */
	usage: RunUsage | null;
}

/** One row of the /runs ledger: a run plus the item it belongs to (chief's runs overview). */
export interface RunLedgerEntry extends RunSummary {
	itemPublicId: string;
	itemTitle: string;
	profile: string | null;
	/** The profile name for display: null/absent reads as the default cluster. */
	archetype: string;
	/** finishedAt - startedAt in ms; null while the run is live. */
	durationMs: number | null;
	/** Why the run is where it is: the receipt's error or summary, the refusal note, or nothing. */
	reason: string | null;
}

export interface WorkItemWithRun extends WorkItem {
	latestRun: RunSummary | null;
}

/** A work item as the Inbox sees it: the row plus read state, urgency, the live proposal and who it holds up. */
export interface BoardItem extends WorkItemWithRun {
	/** Closed items are never unread. */
	unread: boolean;
	/** Why the item needs your input; empty when it does not. Several can hold at once. */
	urgent: UrgentReason[];
	/** Why the item sits in the Errors tab — a failed or refused latest run. */
	errors: ErrorReason[];
	/** `running` while a run is live, `awaiting-approval` while the item is in review; null otherwise. */
	phase: ItemPhase | null;
	/** The remembered classification proposal while the item is captured/classifying. */
	proposal: ClassificationProposal | null;
	/** publicIds of the unfinished items waiting on this one. */
	blocks: string[];
}

/** Everything the work page and the conductor's get_item read. */
export interface WorkItemDetail extends BoardItem {
	runs: RunSummary[];
	/** Newest first. */
	events: ItemEvent[];
	/** True while a classification one-shot is out for this item. */
	proposing: boolean;
	/** The pending steering note the NEXT run's input carries (null when none). */
	steeringNote: string | null;
}

// ——— The direct | managed workbench (2026-12-08) ———

/** One named direct session row, as /api/direct/sessions answers. */
export interface DirectSessionRow {
	id: number;
	projectId: number;
	key: string;
	title: string;
	sessionFile: string | null;
	armedAt: string | null;
	createdAt: string;
	lastUsedAt: string;
}

/** One project-level ledger row: direct turns, tool calls, server events. */
export interface ProjectEvent {
	id: number;
	projectId: number;
	kind: 'turn' | 'tool' | 'server' | 'session';
	text: string;
	createdAt: string;
}

/** The demo project's state (Settings → Demo). It ships with the app; hidden = out of every surface. */
export interface DemoState {
	seeded: boolean;
	visible: boolean;
	projectId: number | null;
	path: string | null;
}

/** The dev-server chip's state (the workbench spec §11.4) — plus its log tail. */
export interface DevServerState {
	id: number;
	projectId: number;
	pid: number | null;
	port: number | null;
	url: string | null;
	status: 'stopped' | 'starting' | 'running' | 'failed';
	logPath: string | null;
	startedAt: string | null;
	error: string | null;
	/** The last lines of the server's output — the chip's popover and failure report. */
	logTail: string[];
}

/** The classification step's proposal: a profile (= chief's archetype) and a target project, or a manual pick. */
export interface ClassificationProposal {
	/** The zeroshot profile proposed; null = the item needs a manual pick. */
	profile: ZeroshotProfile | null;
	targetProject: string | null;
	rationale: string | null;
	/** Set when the proposal fell back to a manual pick — the reason, for the UI. */
	error: string | null;
}

// ——— Tabs and counts ———

/** The tab bar, left to right. `feed` lists events; every other tab lists items. The default tab is `urgent`. */
export const INBOX_TABS = ['urgent', 'errors', 'feed', 'open', 'in-progress', 'in-review', 'done', 'closed'] as const;
export type InboxTab = (typeof INBOX_TABS)[number];
export type ItemTab = Exclude<InboxTab, 'feed'>;
export const DEFAULT_INBOX_TAB: InboxTab = 'urgent';

export interface TabCount {
	total: number;
	unread: number;
}

export interface InboxCounts {
	tabs: Record<InboxTab, TabCount>;
	/** The nav badge: every unread item that is not closed. */
	unreadInbox: number;
}

/** One of the project filter's options: a target path and how many live items name it. */
export interface ProjectCount {
	project: string;
	items: number;
}

/** GET /api/inbox — one tab of the mailbox plus the counts and the processor state, so one poll keeps the page honest. */
export type InboxResponse =
	| {
			tab: 'feed';
			project: string | null;
			events: FeedEntry[];
			counts: InboxCounts;
			processor: ProcessorState;
			projects: ProjectCount[];
	  }
	| {
			tab: ItemTab;
			project: string | null;
			items: BoardItem[];
			counts: InboxCounts;
			processor: ProcessorState;
			projects: ProjectCount[];
	  };

/** Counts by status — the rail and the conductor's ledger_summary. */
export interface BoardCounts {
	captured: number;
	classifying: number;
	queued: number;
	running: number;
	review: number;
	done: number;
	failed: number;
	dropped: number;
	total: number;
	/** Every unread item that is not closed. */
	unread: number;
}

// ——— The background processor (ADR-0010) and the harness ———

export type ProcessorPhase = 'classifying' | 'running';

export interface ProcessorState {
	/** The processor is started — it ticks, classifies new items and starts queued runs on its own (the state word `idle`; `off` when false). */
	started: boolean;
	/** True while a background agent is at work: a classification one-shot is out, or a run is live (whoever started it). */
	active: boolean;
	currentPublicId: string | null;
	currentTitle: string | null;
	phase: ProcessorPhase | null;
	/** Items the processor will still pick up: classifications it may settle + queued items it may start. */
	queueDepth: number;
	/** When the current activity began. Null when idle. */
	startedAt: string | null;
	lastTickAt: string | null;
	ticks: number;
	/** The last error a tick hit — shown, never thrown. */
	lastError: string | null;
}

export interface LiveRun {
	/** The ledger run id. */
	id: number;
	publicId: string;
	title: string;
	startedAt: string;
}

/** One message of a run's raw session transcript (the /session chat window). */
export interface SessionMessage {
	/** Epoch ms of the message (0 when the source has no clock — the .log fallback). */
	at: number;
	sender: string;
	/** `text` is what a worker said; `tool` is a tool call or its result, one mono line. */
	kind: 'text' | 'tool';
	text: string;
}

/** One run in the /session run list — light, no receipt. */
export interface SessionRunRow {
	id: number;
	status: string;
	startedAt: string;
	finishedAt: string | null;
	/** False when the run never reached the engine or its records are gone. */
	hasTranscript: boolean;
}

/** GET /api/session/<publicId> — an item's run list plus the selected run's raw transcript. */
export interface SessionPage {
	item: { publicId: string; title: string };
	runs: SessionRunRow[];
	run: {
		id: number;
		status: string;
		source: 'ledger' | 'artifact' | null;
		truncated: boolean;
		messages: SessionMessage[];
	} | null;
}

/** GET /api/harness — what runs the work, as the settings page shows it. */
export interface HarnessInfo {
	zeroshot: { version: string | null; onPath: boolean };
	pi: PiStatus;
	processor: ProcessorState;
	/** True when the boot environment keeps the processor off (MONSTER_NO_PROCESSOR); the toggle is then inert. */
	processorDisabled: boolean;
	liveRuns: LiveRun[];
	/** The last few runs that finished, newest first — the settings page's "Recent runs". */
	recentRuns: RecentRun[];
}

export interface RecentRun {
	id: number;
	runId: string | null;
	status: RunStatus;
	startedAt: string;
	finishedAt: string | null;
	itemPublicId: string;
	itemTitle: string;
	/** One human sentence: the summary, the error, or the receipt's — never a payload. */
	sentence: string;
}

/** GET /api/presence — is the webapp open in a browser? The Inbox poll carries `x-monster-ui`; a poll within the window means open. */
export interface UiPresence {
	uiOpen: boolean;
	lastUiPollAt: number | null;
	ageMs: number | null;
}

// ——— Search ———

export interface SearchHit {
	publicId: string;
	title: string;
	subtitle: string;
	status: WorkItemStatus;
}

export interface SearchResult {
	query: string;
	items: SearchHit[];
	total: number;
}

// ——— Delivery (ADR-0008, thin) ———

export interface DeliveryResult {
	level: DeliveryLevel;
	ok: boolean;
	/** True when the level is recorded but its adapter is not wired — nothing left the machine. */
	stub: boolean;
	summary: string;
}

// ——— Work-item conversations (the in-process pi runtime, ADR-0020) ———

export type ChatRole = 'user' | 'assistant';

/** One conductor conversation (a pi session file under pi-sessions/home): the Sessions list's row. */
export interface HomeSessionInfo {
	id: string;
	/** The session file's path — the activate endpoint's handle. */
	path: string;
	name: string | null;
	created: string;
	modified: string;
	messageCount: number;
	firstMessage: string | null;
	/** True when this file is the conductor's currently open session. */
	active: boolean;
}

/** A folder registered for work — the only target intake, classification and the Chief accept. */
export interface RegisteredProject {
	id: number;
	name: string;
	path: string;
	/** The preview chip's start line, with an optional {{port}} placeholder; null = not set. */
	devCommand: string | null;
	createdAt: string;
}

/** A registered project plus its ledger-derived insights (the /projects table's row). */

/** One work type (a zeroshot profile) with its controls — shared by the server module and the UI. */
export interface WorkType {
	key: ZeroshotProfile;
	slug: string;
	label: string;
	description: string;
	config: unknown;
	configSource: 'override' | 'bundled';
	items: number;
	settings: {
		/** What executes this type's runs (see RunEngine). */
		engine: RunEngine;
		deliveryLevel: DeliveryLevel;
		autoRun: boolean;
		timeoutMinutes: number;
		autoConfirm: boolean;
		updatedAt: string;
	};
}

/** The work type's process-graph facts, added to every card (chief parity). */
export interface WorkTypeCard extends WorkType {
	/** The active graph's version number; null only before seeding ran. */
	currentVersion: number | null;
	/** How many graph versions the type has. */
	versionCount: number;
	/** The pending draft's id, when the process chat proposed one. */
	pendingDraftId: number | null;
}

/** One node-level change a graph draft carries. */
export interface SpecDiff {
	node: string;
	change: 'added' | 'removed' | 'changed' | 'edge-changed';
	detail: string;
}

/** A version row of a work type's graph, as the pages see it. */
export interface GraphVersionBrief {
	id: number;
	version: number;
	note: string | null;
	createdAt: string;
}

export type WorkTypeChatRole = 'user' | 'assistant' | 'system';

/** One turn of the process-editing chat docked to a work type. */
export interface GraphChatMessage {
	id: number;
	typeKey: string;
	role: WorkTypeChatRole;
	draftId: number | null;
	text: string;
	createdAt: string;
}

/** The graph-draft summary the chat endpoint and the detail payload share. */
export interface GraphDraftBrief {
	id: number;
	baseVersion: number;
	createdAt: string;
	diff: SpecDiff[];
}

/** One work type's whole graph page payload — diagrams are rendered server-side (pele SVG). */
export interface WorkTypeGraphDetail {
	key: ZeroshotProfile;
	slug: string;
	label: string;
	description: string;
	current: GraphVersionBrief | null;
	versions: GraphVersionBrief[];
	selected: (GraphVersionBrief & { isCurrent: boolean }) | null;
	currentSvg: string | null;
	selectedSvg: string | null;
	errors: string[];
	selectedNodes: Array<{ key: string; kind: string; title: string }>;
	draft: GraphDraftBrief | null;
	draftSvg: string | null;
	draftNodes: Array<{ key: string; kind: string; title: string }>;
	messages: GraphChatMessage[];
}

/** One process-chat turn's result — the dock appends nothing locally that the ledger contradicts. */
export interface WorkTypeChatTurn {
	reply: string;
	draft: GraphDraftBrief | null;
	errors: string[];
	note: string | null;
}

export type ProjectWithInsights = RegisteredProject & {
	activeItems: number;
	totalItems: number;
	doneItems: number;
	failedItems: number;
	runs: number;
	failedRuns: number;
	lastActivity: string | null;
	/** The project's composition map summary, when the SFE tool has written one (or the Tools page asks). */
	sfe?: SfeSummary | null;
};

// ——— Composition (SFE): surfaces · core features · entities ———
// The map a project's `.monster/sfe.json` holds, and the triple a work item is attached to.
// Vocabulary follows CONTEXT.md: Surface (user-facing area), Core Feature (capability), Entity
// (named thing the project manages).

export const SFE_KINDS = ['surface', 'feature', 'entity'] as const;
export type SfeKind = (typeof SFE_KINDS)[number];

export interface SfeNode {
	/** Stable id, e.g. `surface:inbox` or `entity:work-item`. */
	id: string;
	kind: SfeKind;
	name: string;
	summary: string;
	/** Project-relative evidence paths the node was read from. */
	paths: string[];
}

export interface SfeLink {
	from: string;
	to: string;
	kind: 'spans' | 'builds-on' | 'exposes';
}

/** The file a project's composition map lives in, relative to the project folder. */
export const SFE_MAP_REL = '.monster/sfe.json';

export interface SfeMap {
	version: 1;
	generatedAt: string;
	durationMs: number;
	projectName: string;
	projectPath: string;
	nodes: SfeNode[];
	links: SfeLink[];
	stats: {
		surfaces: number;
		features: number;
		entities: number;
		filesScanned: number;
		truncated: boolean;
	};
}

/** One resolved node reference, stored on the work item so the label survives a later rescan. */
export interface SfeRef {
	id: string;
	name: string;
}

export type SfeSource = 'tool' | 'grill' | 'manual';

/** The Surface · Core Feature · Entity a work item is attached to. */
export interface SfeAssignment {
	surface: SfeRef | null;
	feature: SfeRef | null;
	entity: SfeRef | null;
	source: SfeSource;
	reason: string | null;
	assignedAt: string;
}

/** The cheap read of a project's map file (the Projects table, the Tools page and list_projects). */
export interface SfeSummary {
	exists: boolean;
	/** Project-relative path (.monster/sfe.json). */
	path: string;
	generatedAt: string | null;
	surfaces: number;
	features: number;
	entities: number;
	durationMs: number | null;
	/** True when no map exists or it is older than the freshness window. */
	stale: boolean;
}

/** One toggleable tool in the Tools tab. */
export interface ToolInfo {
	key: string;
	name: string;
	kind: 'cli';
	/** How to run it by hand, from the app folder. */
	command: string;
	description: string;
	enabled: boolean;
	/** What happens while the tool is on. */
	whenOn: string;
	/** What happens while it is off. */
	whenOff: string;
}

/** GET /api/tools — every tool plus the projects the SFE tool can map. */
export interface ToolsState {
	tools: ToolInfo[];
	projects: ProjectWithInsights[];
}

// ——— Background SFE jobs + sidebar notifications (2026-12-15) ———

export type SfeJobStatus = 'queued' | 'running' | 'done' | 'failed';

/** One SFE CLI run, queued or finished — what the projects/Tools pages poll while a scan runs. */
export interface SfeJobInfo {
	id: string;
	projectId: number | null;
	projectName: string;
	projectPath: string;
	/** Why the scan ran: registration, tool-enabled, run-done, stale-refresh, manual. */
	reason: string;
	status: SfeJobStatus;
	queuedAt: string;
	startedAt: string | null;
	finishedAt: string | null;
	durationMs: number | null;
	error: string | null;
}

export type NotificationKind = 'sfe-scan' | 'sfe-scan-failed';

export interface AppNotification {
	id: number;
	kind: NotificationKind;
	title: string;
	body: string;
	projectPath: string | null;
	createdAt: string;
	read: boolean;
}

/** GET /api/notifications — the sidebar's tray: recent notifications, unread count and live scans. */
export interface NotificationsState {
	notifications: AppNotification[];
	unread: number;
	/** Queued or running SFE scans right now. */
	jobs: SfeJobInfo[];
}

/** One persisted line of a conversation — a work item's (workItemId set) or the home chat's (null). */
export interface ChatMessage {
	id: number;
	workItemId: number | null;
	role: ChatRole;
	content: string;
	createdAt: string;
}

/** One frame of a chat stream: the SSE `data:` payload, oldest first. `tool` is the home chat's action chip. */
export type ChatEvent =
	| { type: 'history'; messages: ChatMessage[] }
	| { type: 'ready' }
	| { type: 'user'; message: ChatMessage }
	| { type: 'delta'; text: string }
	| { type: 'status'; text: string }
	| { type: 'tool'; phase: 'start' | 'end'; toolCallId: string; toolName: string; ok: boolean; detail?: string; args?: Record<string, unknown> }
	| { type: 'assistant'; message: ChatMessage }
	| { type: 'error'; message: string; code?: string }
	| { type: 'done'; aborted: boolean }
	| { type: 'run'; run: RunSummary }
	| { type: 'run-log'; runId: number; line: string }
	| { type: 'command'; command: string; text: string; switched?: boolean };

/** pi's credential state under ~/.monster.work — what /settings and the stream's error banner show. */
export interface PiStatus {
	agentDir: string;
	authPath: string;
	modelsPath: string;
	/** True when at least one model has usable credentials. */
	authenticated: boolean;
	/** The model a new session would use, as `provider/id`. */
	model: string | null;
	/** A broken models.json / settings.json, in words. */
	error: string | null;
	/** Hand-authored config that trips one of the pattern's gotchas (maxTokens floor, baseUrl suffix). */
	warnings: string[];
}

export const PI_NOT_AUTHENTICATED = 'PI_NOT_AUTHENTICATED';

// ——— System check (GET /api/capabilities) ———

/** One line of the system check: a pass/fail badge, a label and the detail under it (null = nothing to say). */
export interface CapabilityCheck {
	key: string;
	label: string;
	ok: boolean;
	detail: string | null;
}

/**
 * "Is everything installed?" — built from timeboxed probes (each capped at 2 s), cached 30 s on
 * the server. Never carries the pairing token — only whether one exists.
 */
export interface CapabilityReport {
	ok: boolean;
	platform: string;
	checks: CapabilityCheck[];
	generatedAt: string;
	cached: boolean;
}

export const STATUS_LABEL: Record<WorkItemStatus, string> = {
	captured: 'captured',
	classifying: 'classifying',
	queued: 'queued',
	running: 'running',
	review: 'in review',
	done: 'done',
	failed: 'failed',
	dropped: 'closed'
};

/** GET /api/runs/<id>/logs?tail=N — the run's worker log tail (one line per worker action). */
export interface RunLogTailPayload {
	lines: string[];
	truncated: boolean;
}

// ——— pi's native slash commands in direct mode (2026-12-10) ———
// The client-side command palette reads this list; direct-commands.ts renders /help from it.
// Client-safe on purpose: pure data, no server imports (pi.ts pulls in the whole SDK).

export interface DirectCommandDef {
	name: string;
	/** The argument hint the palette shows, when the command takes one. */
	args?: string;
	description: string;
}

export const DIRECT_COMMAND_DEFS: readonly DirectCommandDef[] = [
	{ name: 'new', description: 'start a fresh conversation (the old one stays resumable with /resume)' },
	{ name: 'resume', args: '[n | id]', description: 'list recent sessions of this project, or switch to one' },
	{ name: 'fork', description: 'branch the current conversation into a new session' },
	{ name: 'rename', args: '<name>', description: "set this session's display name (what /resume shows)" },
	{ name: 'model', args: '[query]', description: 'list available models, or switch to one' },
	{ name: 'compact', description: 'summarize the context so far to free the window' },
	{ name: 'thinking', args: '<level>', description: 'reasoning level: off, minimal, low, medium, high, xhigh, max' },
	{ name: 'help', description: 'this list' }
];
