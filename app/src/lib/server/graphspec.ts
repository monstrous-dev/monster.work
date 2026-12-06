import { z } from 'zod';

// ——— GraphSpec: the work-type process-graph model (chief ADR-0002/0006, ported) ———
// Each work type carries one versioned process graph: how that kind of work is walked —
// workers do the building, reviewers judge, an approval gate asks the person, a delivery
// node ends the walk. Stored as JSON in graph_versions.spec (immutable, versioned) and
// pinned per work item in work_items.graphVersionId. This module defines, validates, diffs
// and renders the shape; the zeroshot run reads the compiled contract (see work-type-graphs.ts).
//
// Conventions validation enforces:
//   • The FIRST node in `nodes` is the entry node.
//   • A cycle is bounded only when at least one of its edges is `on: "reject"` — reject
//     routing is bounded by bounds.maxRepairLoops, so an all-unconditional cycle never
//     exits and is rejected as "unbounded".
//   • Every path must end in a `delivery` node, and a delivery level beyond leave-local
//     requires an `approval` node (the approval gate).

export const NODE_KINDS = ['worker', 'reviewer', 'script', 'approval', 'delivery'] as const;
export type NodeKind = (typeof NODE_KINDS)[number];

export const EDGE_LABELS = ['pass', 'reject'] as const;
export type EdgeLabel = (typeof EDGE_LABELS)[number];

export const DELIVERY_LEVELS = ['leave-local', 'push', 'pr', 'ship'] as const;
export type DeliveryLevel = (typeof DELIVERY_LEVELS)[number];

/** Live overlay state for a node (classDef names in toMermaid). */
export const NODE_STATES = ['idle', 'running', 'passed', 'rejected'] as const;
export type NodeState = (typeof NODE_STATES)[number];

/** Upper bound on bounds.maxRepairLoops — a guard against a runaway typo (10 loops is "unbounded" to a human). */
export const MAX_REPAIR_LOOPS_CAP = 10;

const NODE_KEY_RE = /^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$/;

export const GraphNodeSchema = z.object({
	key: z.string().regex(NODE_KEY_RE, 'node key must be 1-64 chars: letters, digits, _ or - (starting with a letter or digit)'),
	kind: z.enum(NODE_KINDS),
	title: z.string().min(1).max(200),
	instructions: z.string().max(20_000).optional(),
	model: z.string().max(200).optional()
});

export const GraphEdgeSchema = z.object({
	from: z.string().min(1),
	to: z.string().min(1),
	on: z.enum(EDGE_LABELS).optional()
});

/** Structural shape only — semantics (loops, reachability, tail) live in validateSpec. Unknown keys are stripped. */
export const GraphSpecSchema = z.object({
	nodes: z.array(GraphNodeSchema).min(1),
	edges: z.array(GraphEdgeSchema),
	bounds: z.object({ maxRepairLoops: z.number().int().min(1).max(MAX_REPAIR_LOOPS_CAP) }),
	delivery: z.enum(DELIVERY_LEVELS)
});

export type GraphNode = z.infer<typeof GraphNodeSchema>;
export type GraphEdge = z.infer<typeof GraphEdgeSchema>;
export type GraphSpec = z.infer<typeof GraphSpecSchema>;

/** Parse stored JSON into a GraphSpec. Throws on malformed JSON or shape — a corrupt row must fail loudly. */
export function specFromJson(json: string): GraphSpec {
	return GraphSpecSchema.parse(JSON.parse(json));
}

export function specToJson(spec: GraphSpec): string {
	return JSON.stringify(spec);
}

// ——— Validation ———

export interface ValidationResult {
	ok: boolean;
	errors: string[];
}

/** Never throws. Structural + semantic checks; `errors` is human-readable and ordered. */
export function validateSpec(input: unknown): ValidationResult {
	const parsed = GraphSpecSchema.safeParse(input);
	if (!parsed.success) {
		return {
			ok: false,
			errors: parsed.error.issues.slice(0, 20).map((i) => `${i.path.join('.') || '(spec)'}: ${i.message}`)
		};
	}
	const spec = parsed.data;
	const errors: string[] = [];

	const byKey = new Map<string, GraphNode>();
	for (const n of spec.nodes) {
		if (byKey.has(n.key)) errors.push(`duplicate node key '${n.key}'`);
		else byKey.set(n.key, n);
	}
	for (const e of spec.edges) {
		if (!byKey.has(e.from)) errors.push(`edge '${e.from} → ${e.to}' starts at unknown node '${e.from}'`);
		if (!byKey.has(e.to)) errors.push(`edge '${e.from} → ${e.to}' ends at unknown node '${e.to}'`);
		if (e.from === e.to) errors.push(`edge '${e.from} → ${e.to}' is a self-loop`);
	}
	if (errors.length) return { ok: false, errors }; // fix dangling edges first; the rest would only echo them

	for (const cycle of findUnboundedCycles(spec)) {
		errors.push(`unbounded loop: ${cycle} — every cycle needs a reject edge, bounded by maxRepairLoops`);
	}

	const entry = spec.nodes[0].key;
	const reachable = bfs([entry], spec.edges);
	for (const n of spec.nodes) {
		if (!reachable.has(n.key)) errors.push(`node '${n.key}' is unreachable from entry node '${entry}'`);
	}

	const deliveries = spec.nodes.filter((n) => n.kind === 'delivery');
	if (deliveries.length === 0) errors.push("missing delivery tail: no node of kind 'delivery'");
	const hasOutgoing = new Set(spec.edges.map((e) => e.from));
	for (const n of deliveries) {
		if (hasOutgoing.has(n.key)) errors.push(`delivery node '${n.key}' must end the graph (no outgoing edges)`);
	}
	const canFinish = reverseBfs(
		deliveries.map((n) => n.key),
		spec.edges
	);
	for (const n of spec.nodes) {
		if (n.kind !== 'delivery' && !canFinish.has(n.key)) errors.push(`node '${n.key}' can never reach a delivery node`);
	}
	if (spec.delivery !== 'leave-local' && !spec.nodes.some((n) => n.kind === 'approval')) {
		errors.push(`delivery level '${spec.delivery}' requires an approval-gate node`);
	}

	return { ok: errors.length === 0, errors };
}

/** Cycles made only of non-reject edges, as "a → b → a" paths. Each back edge in the reject-less graph is one. */
function findUnboundedCycles(spec: GraphSpec): string[] {
	const adj = new Map<string, string[]>();
	for (const n of spec.nodes) adj.set(n.key, []);
	for (const e of spec.edges) {
		if (e.on !== 'reject') adj.get(e.from)?.push(e.to);
	}
	const GREY = 1;
	const BLACK = 2;
	const colour = new Map<string, number>();
	const cycles: string[] = [];
	for (const start of spec.nodes) {
		if (colour.get(start.key)) continue;
		const path: string[] = [];
		const next: number[] = [];
		const push = (k: string): void => {
			colour.set(k, GREY);
			path.push(k);
			next.push(0);
		};
		push(start.key);
		while (path.length > 0) {
			const top = path[path.length - 1];
			const outs = adj.get(top) ?? [];
			const i = next[next.length - 1];
			if (i < outs.length) {
				next[next.length - 1] = i + 1;
				const to = outs[i];
				const c = colour.get(to) ?? 0;
				if (c === 0) push(to);
				else if (c === GREY) cycles.push([...path.slice(path.indexOf(to)), to].join(' → '));
			} else {
				colour.set(top, BLACK);
				path.pop();
				next.pop();
			}
		}
	}
	return cycles;
}

function bfs(starts: string[], edges: GraphEdge[]): Set<string> {
	const adj = new Map<string, string[]>();
	for (const e of edges) adj.set(e.from, [...(adj.get(e.from) ?? []), e.to]);
	const seen = new Set<string>();
	const queue = [...starts];
	while (queue.length > 0) {
		const k = queue.shift();
		if (k === undefined || seen.has(k)) continue;
		seen.add(k);
		queue.push(...(adj.get(k) ?? []));
	}
	return seen;
}

function reverseBfs(targets: string[], edges: GraphEdge[]): Set<string> {
	return bfs(
		targets,
		edges.map((e) => ({ from: e.to, to: e.from, on: e.on }))
	);
}

// ——— Rendering (pele consumes this source) ———

const SHAPE: Record<NodeKind, (label: string) => string> = {
	worker: (l) => `[${l}]`,
	reviewer: (l) => `{${l}}`,
	script: (l) => `[[${l}]]`,
	approval: (l) => `{{${l}}}`,
	delivery: (l) => `([${l}])`
};

/** State colours in monster.work tokens: idle quiet, running primary-on-surface, passed solid primary, rejected amber. */
const STATE_STYLE: Record<NodeState, string> = {
	idle: 'fill:#f4f4f5,stroke:#a1a1aa,color:#18181b',
	running: 'fill:#ffffff,stroke:#18181b,color:#18181b',
	passed: 'fill:#18181b,stroke:#18181b,color:#ffffff',
	rejected: 'fill:#fef3c7,stroke:#18181b,color:#18181b'
};

/** Mermaid-safe label: entities for the characters mermaid treats specially, <br/> for newlines. */
function escLabel(s: string): string {
	return s.replace(/&/g, '&amp;').replace(/#/g, '&#35;').replace(/"/g, '#quot;').replace(/\r?\n/g, '<br/>');
}

/**
 * Mermaid id per node key, in node order: `n_` + the key with every non-[A-Za-z0-9_] character
 * replaced by `_`, deduplicated with a `_2`, `_3`… suffix on collision (`a-b` and `a_b`). Pele
 * echoes each id verbatim as `data-id` on the node group, which is how the rendered SVG is
 * mapped back onto graph node keys (pele-svg.ts).
 */
export function mermaidNodeIds(spec: GraphSpec): ReadonlyMap<string /* node key */, string /* mermaid id */> {
	const ids = new Map<string, string>();
	const used = new Set<string>();
	for (const n of spec.nodes) {
		const base = `n_${n.key.replace(/[^A-Za-z0-9_]/g, '_')}`;
		let id = base;
		for (let i = 2; used.has(id); i++) id = `${base}_${i}`;
		used.add(id);
		ids.set(n.key, id);
	}
	return ids;
}

export function toMermaid(spec: GraphSpec, stateMap: Readonly<Record<string, NodeState>> = {}): string {
	const ids = mermaidNodeIds(spec);
	const idFor = (key: string): string => ids.get(key) ?? key;

	const lines = ['flowchart TD'];
	for (const n of spec.nodes) lines.push(`  ${idFor(n.key)}${SHAPE[n.kind](`"${escLabel(n.title)}"`)}`);
	for (const e of spec.edges) {
		if (!ids.has(e.from) || !ids.has(e.to)) continue; // dangling edge — validateSpec reports it
		lines.push(e.on ? `  ${idFor(e.from)} -->|${e.on}| ${idFor(e.to)}` : `  ${idFor(e.from)} --> ${idFor(e.to)}`);
	}
	for (const state of NODE_STATES) lines.push(`  classDef ${state} ${STATE_STYLE[state]}`);
	for (const state of NODE_STATES) {
		const members = spec.nodes.filter((n) => stateMap[n.key] === state).map((n) => idFor(n.key));
		if (members.length > 0) lines.push(`  class ${members.join(',')} ${state}`);
	}
	return lines.join('\n');
}

// ——— Diff (the node-level summary a draft carries) ———

export type SpecChange = 'added' | 'removed' | 'changed' | 'edge-changed';

export interface SpecDiff {
	node: string;
	change: SpecChange;
	detail: string;
}

const DIFF_FIELDS = ['kind', 'title', 'instructions', 'model'] as const;

const edgeKey = (e: GraphEdge): string => `${e.from}→${e.to}#${e.on ?? ''}`;

function fmtValue(v: string | undefined): string {
	if (v === undefined) return '—';
	const shown = v.length > 40 ? `${v.slice(0, 39)}…` : v;
	return JSON.stringify(shown);
}

/**
 * Node-level summary of a → b. Nodes added/removed/changed, edges attributed to their
 * `from` node (skipped when that node itself was added or removed — implied), and
 * graph-level bounds/delivery changes under the pseudo-nodes "bounds" and "delivery".
 * Identical specs diff to []. Deterministic: b's node order, then a's removed nodes.
 */
export function diffSpecs(a: GraphSpec, b: GraphSpec): SpecDiff[] {
	const am = new Map(a.nodes.map((n) => [n.key, n] as const));
	const bm = new Map(b.nodes.map((n) => [n.key, n] as const));
	const perNode = new Map<string, SpecDiff[]>();
	const add = (node: string, d: SpecDiff): void => {
		const list = perNode.get(node) ?? [];
		list.push(d);
		perNode.set(node, list);
	};

	for (const n of b.nodes) {
		if (!am.has(n.key)) add(n.key, { node: n.key, change: 'added', detail: `${n.kind} "${n.title}"` });
	}
	for (const n of a.nodes) {
		if (!bm.has(n.key)) add(n.key, { node: n.key, change: 'removed', detail: `${n.kind} "${n.title}"` });
	}
	for (const n of b.nodes) {
		const prev = am.get(n.key);
		if (!prev) continue;
		const changed = DIFF_FIELDS.filter((f) => prev[f] !== n[f]).map((f) => `${f}: ${fmtValue(prev[f])} → ${fmtValue(n[f])}`);
		if (changed.length > 0) add(n.key, { node: n.key, change: 'changed', detail: changed.join('; ') });
	}

	const ae = new Set(a.edges.map(edgeKey));
	const be = new Set(b.edges.map(edgeKey));
	const edgeDetail = (e: GraphEdge, sign: '-' | '+'): string => `${sign} → ${e.to}${e.on ? ` (on ${e.on})` : ''}`;
	for (const e of a.edges) {
		if (!be.has(edgeKey(e)) && bm.has(e.from)) add(e.from, { node: e.from, change: 'edge-changed', detail: edgeDetail(e, '-') });
	}
	for (const e of b.edges) {
		if (!ae.has(edgeKey(e)) && am.has(e.from)) add(e.from, { node: e.from, change: 'edge-changed', detail: edgeDetail(e, '+') });
	}

	if (a.bounds.maxRepairLoops !== b.bounds.maxRepairLoops) {
		add('bounds', { node: 'bounds', change: 'changed', detail: `maxRepairLoops ${a.bounds.maxRepairLoops} → ${b.bounds.maxRepairLoops}` });
	}
	if (a.delivery !== b.delivery) add('delivery', { node: 'delivery', change: 'changed', detail: `${a.delivery} → ${b.delivery}` });

	const order = [...b.nodes.map((n) => n.key), ...a.nodes.map((n) => n.key), 'bounds', 'delivery'];
	const out: SpecDiff[] = [];
	for (const key of new Set(order)) out.push(...(perNode.get(key) ?? []));
	return out;
}
