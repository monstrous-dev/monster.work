import type { GraphEdge, GraphNode, GraphSpec } from '$lib/server/graphspec';

// ——— The spec-driven graph walker's pure core (pirun.ts executes it) ———
// Everything that DECIDES lives here, free of I/O so it is unit-testable without a session or
// a database: the brevity contract texts, the verdict parser, the prompt builders, and the
// GraphWalker — the data-driven scheduler that reads the active GraphSpec at run time. ZERO
// hardcoding to the seed shape: editing or adding a graph at /work-types changes the next run.
//
// Routing semantics (what the executor implements against this scheduler):
//   · labeled edges fire only on the matching outcome; UNLABELED out-edges ALL fire;
//   · a node whose in-edges include a `reject` edge is a REPAIR SINK — any single firing
//     in-edge re-executes it (the worker re-runs after any one rejection);
//   · any other multi-in-edge node JOINS: it executes once all of its (non-reject) in-edges
//     have fired since its last execution;
//   · reject cycles are bounded by bounds.maxRepairLoops — once the loop count reaches the
//     bound, further rejections force-advance along the pass edges with a receipt note.

/** The brevity contract — appended to the pi runner's worker system prompt ONLY (never composeSpec; the zeroshot path stays byte-identical). */
export const BREVITY_CONTRACT = [
	'## Brevity contract',
	'',
	'Act first; narrate only decisions worth recording. Progress messages are one line.',
	'No code dumps, no restating the spec — the diff and the session file carry the detail.',
	'Finish with a compact markdown report of about 120 words:',
	'',
	'## What changed',
	'## Verified how',
	'## Notes'
].join('\n');

/** The fresh-context reviewer's system prompt: verdict line + at most three one-line reasons. */
export const REVIEWER_SYSTEM_PROMPT = [
	'You are a fresh-context reviewer in a work-graph run. You see the change only through the diff provided — you never inherit the worker’s context.',
	'Review only what the node instructions ask; do not re-litigate anything else.',
	"Finish with a one-line verdict 'PASS' or 'REJECT' as the LAST line, followed by at most three one-line reasons.",
	'Missing or ambiguous verdicts are treated as REJECT.'
].join('\n');

export type Verdict = 'PASS' | 'REJECT';
export type EdgeOutcome = 'pass' | 'reject';

/** The verdict is the LAST literal PASS/REJECT line in the message; null when there is none (fail-closed upstream). */
export function parseVerdict(text: string | null | undefined): Verdict | null {
	if (!text) return null;
	const lines = text.split(/\r?\n/);
	for (let i = lines.length - 1; i >= 0; i--) {
		const line = lines[i].trim().toUpperCase();
		if (line === 'PASS') return 'PASS';
		if (line === 'REJECT') return 'REJECT';
	}
	return null;
}

/** The reviewer's reasons: the non-empty lines after the verdict line, at most `max`, joined — the verbatim material for repair feedback and forced-advance notes. */
export function verdictReasons(text: string | null | undefined, max = 3): string {
	if (!text) return '';
	const lines = text.split(/\r?\n/).map((l) => l.trim());
	let v = -1;
	for (let i = lines.length - 1; i >= 0; i--) {
		const up = lines[i].toUpperCase();
		if (up === 'PASS' || up === 'REJECT') {
			v = i;
			break;
		}
	}
	if (v === -1) return '';
	return lines
		.slice(v + 1)
		.filter(Boolean)
		.slice(0, max)
		.join(' | ');
}

/** The walk's entry node: the first node with no incoming edges, falling back to the document-order first node (the validation convention). */
export function entryNodeOf(spec: GraphSpec): GraphNode {
	const hasIn = new Set(spec.edges.map((e) => e.to));
	return spec.nodes.find((n) => !hasIn.has(n.key)) ?? spec.nodes[0];
}

/** One executed node's receipt line (receipt.nodes[] and the paused walk state). */
export interface NodeOutcome {
	key: string;
	kind: string;
	label: EdgeOutcome;
	/** Reviewers/approval: PASS/REJECT (or 'approved'/'rejected' for the gate, 'REJECT (forced advance)' under the cap). */
	verdict?: string;
	/** Scripts: the process exit code (null when it never ran — no command, ceiling spent). */
	exitCode?: number | null;
	sessionFile?: string | null;
	/** Scripts: captured stdout/stderr tail (≤400 chars). */
	outputTail?: string;
	note?: string;
	/** The repair-loop count in effect when the node ran. */
	loops?: number;
}

/** The serialized walk state — what the receipt carries at the approval pause (and at settle, as the audit trail). */
export interface WalkState {
	/** The node the walk is parked on (the approval gate) while paused; null while running. */
	currentNode: string | null;
	loops: number;
	notes: string[];
	/** Every executed node's outcome, in execution order — also surfaced flat as receipt.nodes. */
	outcomes: NodeOutcome[];
	workerSessionId: string | null;
	workerSessionFile: string | null;
}

const edgeId = (e: GraphEdge): string => `${e.from}->${e.to}:${e.on ?? ''}`;

export class GraphWalker {
	readonly spec: GraphSpec;
	readonly state: WalkState;
	private readonly inEdges: Map<string, GraphEdge[]>;
	private readonly satisfied: Map<string, Set<string>>;
	private queue: string[] = [];
	private workerRan = false;

	constructor(spec: GraphSpec, state?: Partial<WalkState>) {
		this.spec = spec;
		this.state = {
			currentNode: null,
			loops: 0,
			notes: [],
			outcomes: [],
			workerSessionId: null,
			workerSessionFile: null,
			...state
		};
		this.inEdges = new Map(spec.nodes.map((n) => [n.key, spec.edges.filter((e) => e.to === n.key)]));
		this.satisfied = new Map(spec.nodes.map((n) => [n.key, new Set<string>()]));
	}

	entryNode(): GraphNode {
		return entryNodeOf(this.spec);
	}

	node(key: string): GraphNode {
		const n = this.spec.nodes.find((x) => x.key === key);
		if (!n) throw new Error(`graph has no node '${key}'`);
		return n;
	}

	/** Seed the walk: returns the initial ready list (the entry node). */
	start(): string[] {
		this.queue = [this.entryNode().key];
		return this.drain();
	}

	get loops(): number {
		return this.state.loops;
	}

	/** True once the repair-loop count has reached bounds.maxRepairLoops — further rejections force-advance. */
	get capped(): boolean {
		return this.state.loops >= this.spec.bounds.maxRepairLoops;
	}

	/** Called just before a node executes; counts worker re-entries as repair loops. */
	trackExecution(node: GraphNode): void {
		if (node.kind === 'worker') {
			if (this.workerRan) this.state.loops++;
			this.workerRan = true;
		}
		this.state.currentNode = node.key;
	}

	/** The reviewer/script rejections since the worker's last execution, verbatim (verdict + reasons). */
	rejections(): string[] {
		const out: string[] = [];
		for (let i = this.state.outcomes.length - 1; i >= 0; i--) {
			const o = this.state.outcomes[i];
			if (o.kind === 'worker') break;
			if (o.label === 'reject') {
				out.push(o.verdict ? `${o.verdict}${o.note ? ` — ${o.note}` : ''}` : (o.note ?? o.key));
			}
		}
		return out.reverse();
	}

	/** The repair feedback the worker is re-prompted with: the rejections verbatim + the fix order. */
	repairFeedback(): string {
		const rej = this.rejections();
		return ['The reviewers rejected the change:', ...rej.map((r) => `- ${r}`), '', 'Fix the issues and re-run your checks.'].join('\n');
	}

	/** The forced-advance note (receipt + approval prompt) when rejections past the cap no longer loop. `current` carries the rejection that triggered the force — it is not yet in the outcomes. */
	forcedAdvanceNote(current: string[] = []): string {
		const rej = [...this.rejections(), ...current];
		return `forced advance after ${this.state.loops} repair loops; rejections: ${rej.join(' | ') || '(none recorded)'}`;
	}

	/**
	 * Record a completed node's outcome and return the next ready node keys (deduped, in fire
	 * order). Labeled edges fire only on the matching outcome; unlabeled edges always fire.
	 */
	advance(node: GraphNode, label: EdgeOutcome, extra: Partial<NodeOutcome> = {}): string[] {
		this.state.outcomes.push({ key: node.key, kind: node.kind, label, loops: this.state.loops, ...extra });
		this.state.currentNode = null;
		const fired: string[] = [];
		for (const e of this.spec.edges.filter((x) => x.from === node.key)) {
			if (e.on && e.on !== label) continue;
			const target = this.spec.nodes.find((x) => x.key === e.to);
			if (!target) continue;
			const ins = this.inEdges.get(target.key) ?? [];
			if (ins.some((i) => i.on === 'reject')) {
				// repair sink: every firing in-edge re-executes it
				fired.push(target.key);
			} else if (ins.length <= 1) {
				fired.push(target.key);
			} else {
				const s = this.satisfied.get(target.key)!;
				s.add(edgeId(e));
				if (ins.every((i) => s.has(edgeId(i)))) {
					s.clear();
					fired.push(target.key);
				}
			}
		}
		return this.enqueue(fired);
	}

	private enqueue(keys: string[]): string[] {
		const seen = new Set(this.queue);
		for (const k of keys) {
			if (!seen.has(k)) {
				seen.add(k);
				this.queue.push(k);
			}
		}
		return this.drain();
	}

	private drain(): string[] {
		const out = this.queue;
		this.queue = [];
		return out;
	}
}

// ——— prompt builders ———

/** The worker's per-node prompt: the node's instructions, plus the repair feedback on re-entry. */
export function workerTaskPrompt(node: GraphNode, repairLoop: { loop: number; max: number; feedback: string } | null): string {
	const head = `== TASK: ${node.title} ==`;
	const body = node.instructions?.trim() ? node.instructions.trim() : node.title;
	if (!repairLoop) return [head, body].join('\n');
	return [
		head,
		body,
		'',
		`== REPAIR REQUEST (repair loop ${repairLoop.loop} of ${repairLoop.max}) ==`,
		repairLoop.feedback
	].join('\n');
}

/** The reviewer's single prompt: the node instructions, the change under review, and the work item for grounding. */
export function reviewerPrompt(
	node: GraphNode,
	diff: string,
	item: { title: string; spec: string }
): string {
	return [
		`== REVIEW: ${node.title} ==`,
		node.instructions?.trim() ?? node.title,
		'',
		'== Change under review (git diff HEAD) ==',
		diff,
		'',
		'== Work item ==',
		`# ${item.title}`,
		item.spec.trim()
	].join('\n');
}

/** The approval gate's prompt: what the person sees when the walk pauses. */
export function approvalPrompt(walker: GraphWalker, nodeTitle: string, workerSummary: string | null): string {
	const verdicts = walker.state.outcomes.filter((o) => o.verdict).map((o) => `${o.key}: ${o.verdict}`);
	return [
		`The process graph reached the approval gate (${nodeTitle}); the run is paused until you decide.`,
		workerSummary ? `Worker's report:\n\n${workerSummary}` : null,
		verdicts.length ? `Verdicts so far:\n- ${verdicts.join('\n- ')}` : null,
		...walker.state.notes.map((n) => `Note: ${n}`)
	]
		.filter((x): x is string => x !== null)
		.join('\n\n');
}

// ——— small pure helpers ———

/** The script node's command: its instruction's first non-empty line (markdown fences stripped), capped. */
export function scriptCommand(instructions: string | null | undefined): string {
	if (!instructions) return '';
	const unfenced = instructions.replace(/```[a-zA-Z]*\n?/g, '').trim();
	const line = unfenced.split(/\r?\n/).find((l) => l.trim().length > 0);
	return (line ?? '').trim().slice(0, 500);
}

/** The last `n` characters of a string, trimmed — the captured script output tail. */
export function tailOf(text: string, n = 400): string {
	return `${text ?? ''}`.trim().slice(-n);
}
