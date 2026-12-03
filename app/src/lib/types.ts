// Shared between server and client — plain data shapes only, no node imports.

/** Work-item statuses; the CHECK constraint in db.ts is generated from this list. */
export const STATUSES = ['intake', 'running', 'review', 'done', 'failed'] as const;
export type WorkItemStatus = (typeof STATUSES)[number];

/** Run statuses in the ledger. An item's status mirrors its latest run once one exists. */
export const RUN_STATUSES = ['running', 'done', 'review', 'failed'] as const;
export type RunStatus = (typeof RUN_STATUSES)[number];

/**
 * Named zeroshot profiles offered at intake (ADR-0021). `default` is zeroshot's own default
 * cluster config (no flag passed); the other names are the extension point — see zeroshot.ts.
 */
export const ZEROSHOT_PROFILES = ['default', 'bugfix', 'feature', 'chore'] as const;
export type ZeroshotProfile = (typeof ZEROSHOT_PROFILES)[number];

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
}

export interface WorkItemWithRun extends WorkItem {
	latestRun: RunSummary | null;
}

export interface WorkItemDetail extends WorkItemWithRun {
	runs: RunSummary[];
}

export interface BoardCounts {
	intake: number;
	running: number;
	review: number;
	done: number;
	failed: number;
	total: number;
}

// ——— Work-item conversations (the in-process pi runtime, ADR-0020) ———

export type ChatRole = 'user' | 'assistant';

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
	| { type: 'tool'; phase: 'start' | 'end'; toolCallId: string; toolName: string; ok: boolean; detail?: string }
	| { type: 'assistant'; message: ChatMessage }
	| { type: 'error'; message: string; code?: string }
	| { type: 'done'; aborted: boolean };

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
	intake: 'intake',
	running: 'running',
	review: 'review',
	done: 'done',
	failed: 'failed'
};
