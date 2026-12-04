import type { BoardItem, HarnessInfo } from '$lib/types';

// ——— One machine state, told in one vocabulary (gauntlet r4, B) ———
// "Is it working?" had three answers: the inbox header said "working <title>", the RUNS card said
// "No run live", the row said "classifying-stalled". The processor line names WHAT works —
// "Classifying <title>…" while the classifier is on an item, "Running <title>…" only while a
// zeroshot run is live, "Queue clear" when idle — and the inbox header and the home rail's RUNS
// card both read it from here. Pure: the harness (its processor state and live runs) and, for a
// title the state does not carry, the board.

export type ProcessorVerb = 'Classifying' | 'Running';

export interface ProcessorLine {
	state: 'off' | 'classifying' | 'running' | 'idle';
	/** The verb that names what works; null when nothing does. */
	verb: ProcessorVerb | null;
	/** The item being worked, by name and id; null when nothing is. */
	title: string | null;
	publicId: string | null;
	/** Items the processor will still pick up. */
	waiting: number;
	/** The whole line, the same words everywhere: "Classifying <title>…", "Running <title>…", "Queue clear", "3 queued", "nothing starts on its own". */
	text: string;
	/** The inbox header's short form — the verb and the count, the title left to its row: "Classifying 1 · 3 waiting". */
	head: string;
}

const OFF: ProcessorLine = {
	state: 'off',
	verb: null,
	title: null,
	publicId: null,
	waiting: 0,
	text: 'nothing starts on its own',
	head: 'nothing starts on its own'
};

/** The processor line, or null while the harness has not answered (nothing is said yet). */
export function processorLine(
	harness: Pick<HarnessInfo, 'processor' | 'liveRuns'> | null | undefined,
	items: readonly Pick<BoardItem, 'publicId' | 'title'>[] = []
): ProcessorLine | null {
	if (!harness) return null;
	const proc = harness.processor;
	if (!proc.started) return { ...OFF, waiting: proc.queueDepth };
	if (proc.active && (proc.phase === 'classifying' || proc.phase === 'running')) {
		const verb: ProcessorVerb = proc.phase === 'classifying' ? 'Classifying' : 'Running';
		const publicId = proc.currentPublicId;
		const title =
			(proc.currentTitle ?? '').trim() || (publicId ? (items.find((i) => i.publicId === publicId)?.title ?? null) : null);
		return {
			state: proc.phase,
			verb,
			title,
			publicId,
			waiting: proc.queueDepth,
			text: title ? `${verb} ${title}…` : `${verb}…`,
			head: `${verb} 1${proc.queueDepth > 0 ? ` · ${proc.queueDepth} waiting` : ''}`
		};
	}
	const count = proc.queueDepth > 0 ? `${proc.queueDepth} queued` : 'Queue clear';
	return { state: 'idle', verb: null, title: null, publicId: null, waiting: proc.queueDepth, text: count, head: count };
}

/** True while the processor is on this very item — the row wears the same working dot as the header. */
export function isWorkingOn(line: ProcessorLine | null, publicId: string): boolean {
	return !!line && line.publicId === publicId && (line.state === 'classifying' || line.state === 'running');
}
