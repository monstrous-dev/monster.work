// Shared between server and client — plain data shapes only, no node imports.

/** Work-item statuses; the CHECK constraint in db.ts is generated from this list. */
export const STATUSES = ['intake', 'running', 'review', 'done', 'failed'] as const;
export type WorkItemStatus = (typeof STATUSES)[number];

/** Run statuses in the ledger. An item's status mirrors its latest run once one exists. */
export const RUN_STATUSES = ['running', 'done', 'review', 'failed'] as const;
export type RunStatus = (typeof RUN_STATUSES)[number];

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

export const STATUS_LABEL: Record<WorkItemStatus, string> = {
	intake: 'intake',
	running: 'running',
	review: 'review',
	done: 'done',
	failed: 'failed'
};
