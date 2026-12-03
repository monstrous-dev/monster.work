import fs from 'node:fs';
import { classifyProposal, type ClassifyDeps } from '$lib/server/classify';
import { ZEROSHOT_PROFILES, type ClassificationProposal, type WorkItem } from '$lib/types';

// ——— Classification proposals in memory ———
// classifyProposal runs one pi one-shot and RETURNS the proposal; nothing binds until it is
// confirmed. The proposal lives here, keyed by work item — not in SQLite — so the processor and
// the work page can read it while the item's row says `classifying`. A lost proposal (app
// restart) is simply proposed again. No dependency on workitems.ts from here: that module reads
// proposals to compute urgency, so the arrow only points one way.

export type ProposalItem = Pick<WorkItem, 'id' | 'title' | 'spec' | 'targetProject' | 'profile'>;

const proposals = new Map<number, { at: string; proposal: ClassificationProposal }>();
const inFlight = new Map<number, Promise<ClassificationProposal>>();

export function rememberProposal(workItemId: number, proposal: ClassificationProposal): void {
	proposals.set(workItemId, { at: new Date().toISOString(), proposal });
}

export function getProposal(workItemId: number): ClassificationProposal | null {
	return proposals.get(workItemId)?.proposal ?? null;
}

/** A pi one-shot for this item's proposal is still out. */
export function isProposing(workItemId: number): boolean {
	return inFlight.has(workItemId);
}

/** After a confirm or a drop the proposal has no further use. */
export function forgetProposal(workItemId: number): void {
	proposals.delete(workItemId);
}

export interface ProposalStatus {
	proposal: ClassificationProposal | null;
	proposing: boolean;
}

/** What the UI needs to draw the classification step: the remembered proposal, if any, and whether a pi one-shot is still out for it. */
export function proposalStatus(workItemId: number): ProposalStatus {
	return { proposal: getProposal(workItemId), proposing: isProposing(workItemId) };
}

/** Tests only. */
export function clearProposals(): void {
	proposals.clear();
	inFlight.clear();
}

export function isDirectory(p: string): boolean {
	try {
		return fs.statSync(p).isDirectory();
	} catch {
		return false;
	}
}

/**
 * The rule the processor and the inbox share: a proposal a machine may confirm on its own — a
 * known profile, and either no target project (the work runs in the app's home) or one that is
 * an existing folder.
 */
export function autoConfirmable(p: ClassificationProposal | null): p is ClassificationProposal {
	if (!p || p.profile === null) return false;
	if (!(ZEROSHOT_PROFILES as readonly string[]).includes(p.profile)) return false;
	return !p.targetProject || isDirectory(p.targetProject);
}

/** True while a remembered proposal cannot be confirmed by the machine — the item is urgent until the person picks. */
export function needsPick(workItemId: number): boolean {
	const p = getProposal(workItemId);
	return p !== null && !autoConfirmable(p);
}

/**
 * Propose for an item and remember the result. Never throws (classifyProposal already falls back
 * to a manual pick); a second call while the first is still running joins it instead of
 * spawning a second pi session. The caller marks the item `classifying`.
 */
export function kickProposal(item: ProposalItem, deps: ClassifyDeps): Promise<ClassificationProposal> {
	const running = inFlight.get(item.id);
	if (running) return running;
	const p = classifyProposal(item, deps)
		.then((proposal) => {
			rememberProposal(item.id, proposal);
			return proposal;
		})
		.finally(() => {
			if (inFlight.get(item.id) === p) inFlight.delete(item.id);
		});
	inFlight.set(item.id, p);
	return p;
}
