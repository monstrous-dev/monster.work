import { cleanProse, runSentence } from '$lib/prose';
import type { RunSummary, WorkItem } from '$lib/types';

// ——— One primary per decision (gauntlet r1, A; said once, r3 P1) ———
// The work page has ONE figure, and the item's status alone decides it: the panel that owns the
// next action and the words on its primary. The rail's Execute card exists only where a run action
// lives there — queued (Run with zeroshot) and running (the live state); everywhere else the card
// is not rendered at all, because the action is the panel's (Confirm / Approve / Retry) or the
// Item card's (Run again). Never two solid primaries on one screen, and never a disabled button
// restating a gate the chip already names.

export type NextActionKind = 'classify' | 'approve' | 'retry' | 'run' | 'live' | 'again' | 'closed';

/** The panel that owns the figure; null when the figure is a live state, not a control. */
export type NextActionOwner = 'classification' | 'approval' | 'outcome' | 'execute' | 'item' | null;

export interface ExecuteControl {
	/** The Execute card's button label. */
	label: string;
	/** True only while the Execute card IS the figure (status `queued`). */
	primary: boolean;
	disabled: boolean;
	/** The state line under the button: what the one click does, or the live state. */
	line: string;
}

export interface NextAction {
	kind: NextActionKind;
	owner: NextActionOwner;
	/** The primary's words; null when the figure is a state, not a button. */
	label: string | null;
	/** The rail's Execute card — null where no run action lives there (the card is not rendered). */
	execute: ExecuteControl | null;
	/** A done item's "Run again", inside the Item card. */
	again: boolean;
}

/** The default run ceiling in minutes, when the run's own words do not name it — RUN_TIMEOUT_MS in zeroshot.ts. */
export const RUN_CEILING_MINUTES = 20;

/**
 * The one next action, from the status alone:
 *   captured / classifying → the Classification panel's Confirm (no Execute card)
 *   review                 → the Approval gate's Approve   (no Execute card)
 *   failed                 → Retry run, inside the outcome card (no Execute card)
 *   queued                 → Run with zeroshot, on the Execute card itself
 *   running                → the live state on the Execute card (no button is the figure)
 *   done                   → no primary; "Run again" as outline inside the Item card
 *   dropped                → nothing; closed items never run
 */
export function nextActionFor(item: Pick<WorkItem, 'status'>): NextAction {
	switch (item.status) {
		case 'captured':
		case 'classifying':
			return {
				kind: 'classify',
				owner: 'classification',
				label: 'Confirm — queue for a run',
				execute: null,
				again: false
			};
		case 'review':
			return {
				kind: 'approve',
				owner: 'approval',
				label: 'Approve',
				execute: null,
				again: false
			};
		case 'failed':
			return {
				kind: 'retry',
				owner: 'outcome',
				label: 'Retry run',
				execute: null,
				again: false
			};
		case 'queued':
			return {
				kind: 'run',
				owner: 'execute',
				label: 'Run with zeroshot',
				execute: {
					label: 'Run with zeroshot',
					primary: true,
					disabled: false,
					line: 'One click starts a zeroshot cluster on this spec under a 20-minute ceiling; the outcome lands in the run ledger and the feed.'
				},
				again: false
			};
		case 'running':
			return {
				kind: 'live',
				owner: null,
				label: null,
				execute: {
					label: 'A run is live',
					primary: false,
					disabled: true,
					line: 'The run is live — its row in the ledger follows it to the 20-minute ceiling at the latest.'
				},
				again: false
			};
		case 'done':
			return {
				kind: 'again',
				owner: 'item',
				label: null,
				execute: null,
				again: true
			};
		case 'dropped':
			return {
				kind: 'closed',
				owner: null,
				label: null,
				execute: null,
				again: false
			};
	}
}

// ——— The failure is the figure (gauntlet r1, D) ———

export interface Outcome {
	/** The figure's one sentence. */
	text: string;
	/** True when the run ended at its time ceiling: the sentence names the ceiling. */
	ceiling: boolean;
	/** The run's own words, when they say more than the bare timeout. */
	detail: string | null;
}

const TIMEOUT = /timed?\s*out|time-out|deadline/i;
const BARE_TIMEOUT = /^(the run\s+)?timed out after \d+\s*min\.?$/i;

/**
 * What a failed item's outcome card says: the item's own note (the run's error, or "interrupted
 * by a restart"), else the latest run's sentence. A timeout is said as the ceiling it hit — the
 * cause and the lever in one line — and the run's words are kept underneath only when they add
 * something. Null for any other status: no card, the figure lives elsewhere.
 */
export function outcomeFor(
	item: Pick<WorkItem, 'status' | 'lastRunNote'> & { latestRun: RunSummary | null }
): Outcome | null {
	if (item.status !== 'failed') return null;
	const s = cleanProse(item.lastRunNote) ?? (item.latestRun ? runSentence(item.latestRun) : null);
	if (!s) return null;
	if (!TIMEOUT.test(s)) return { text: s, ceiling: false, detail: null };
	const mins = /(\d+)\s*min/i.exec(s)?.[1] ?? String(RUN_CEILING_MINUTES);
	return {
		text: `The run hit its ${mins}-minute ceiling.`,
		ceiling: true,
		detail: BARE_TIMEOUT.test(s.trim()) ? null : s
	};
}
