import type { DatabaseSync } from 'node:sqlite';

// ——— The approval-gate registry for paused graph walks (leaf module: types only) ———
// A graph walk that reaches its `approval` node parks the run at 'review' and AWAITS the
// person's decision. The walker (pirun.ts) registers the pause here; the existing approval-gate
// API path (delivery.ts approveItem/rejectItem) resolves it. Everything is in-process: a server
// restart mid-pause kills the walk, and the boot reconciliation settles the run interrupted —
// acceptable v1. This module is a leaf on purpose: both pirun.ts and delivery.ts import it, so
// no runtime import cycle can form.

export interface GraphGateInit {
	/** The paused walk's work item — approveItem/rejectItem look the gate up by it. */
	workItemId: number;
	runId: number;
	database: DatabaseSync;
}

export interface GraphGate extends GraphGateInit {
	/** Approve (true) or reject (false, with the optional person's note) the paused walk. */
	resolve(approved: boolean, note?: string): void;
	wait(): Promise<{ approved: boolean; note?: string }>;
	/** The walk's whole promise — set by pirun.ts right after the walk starts; approveItem awaits it so the endpoint answers after the resumed walk settled. */
	done: Promise<unknown> | null;
	/** Set by the shutdown sweep before resolving: why this pause was killed; the walk settles failed with it. */
	interruptedNote: string | null;
}

/** Every paused walk this process is holding, by work item id. */
const gates = new Map<number, GraphGate>();

export function registerGraphGate(init: GraphGateInit): GraphGate {
	let resolveFn!: (answer: { approved: boolean; note?: string }) => void;
	const promise = new Promise<{ approved: boolean; note?: string }>((res) => {
		resolveFn = res;
	});
	const gate: GraphGate = {
		...init,
		resolve: (approved, note) => resolveFn({ approved, note }),
		wait: () => promise,
		done: null,
		interruptedNote: null
	};
	gates.set(init.workItemId, gate);
	return gate;
}

export function graphGateFor(workItemId: number): GraphGate | null {
	return gates.get(workItemId) ?? null;
}

export function clearGraphGate(workItemId: number): void {
	gates.delete(workItemId);
}

/** Every paused walk still held — the shutdown sweep settles them. */
export function pendingGraphGates(): GraphGate[] {
	return [...gates.values()];
}
