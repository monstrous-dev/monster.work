import type { ItemEventKind, WorkItemStatus } from '$lib/types';

// ——— Status in the Midday register ———
// The words stay zinc; only a 6px dot carries the meaning: green for ok, amber for warn, red for
// danger, grey for neutral. A live run is the one status that goes solid — the ink itself —
// because it is the one thing on the board that is active right now.

export type Tone = 'neutral' | 'ok' | 'warn' | 'danger' | 'active';
export type BadgeVariant = 'default' | 'secondary' | 'outline' | 'tag' | 'tag-rounded';

export interface BadgeSpec {
	variant: BadgeVariant;
	tone: Tone | null;
}

const STATUS: Partial<Record<string, BadgeSpec>> = {
	captured: { variant: 'tag', tone: 'neutral' },
	classifying: { variant: 'tag', tone: 'neutral' },
	queued: { variant: 'tag', tone: 'neutral' },
	running: { variant: 'default', tone: null },
	review: { variant: 'tag', tone: 'warn' },
	done: { variant: 'tag', tone: 'ok' },
	failed: { variant: 'tag', tone: 'danger' },
	dropped: { variant: 'tag', tone: null }
};

/** How a work-item (or run) status reads: its badge recipe and its dot. Unknown statuses read neutral. */
export function statusBadge(status: WorkItemStatus | string): BadgeSpec {
	return STATUS[status] ?? { variant: 'tag', tone: 'neutral' };
}

const EVENT: Partial<Record<string, Tone>> = {
	passed: 'ok',
	'node-passed': 'ok',
	failed: 'danger',
	'node-rejected': 'danger',
	'awaiting-approval': 'warn',
	repair: 'warn',
	note: 'neutral'
};

/** How a feed milestone reads. Unknown kinds read neutral. */
export function eventTone(kind: ItemEventKind | string): Tone {
	return EVENT[kind] ?? 'neutral';
}
