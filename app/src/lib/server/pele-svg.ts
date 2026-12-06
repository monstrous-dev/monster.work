import { PeleError, render } from 'pele';
import { mermaidNodeIds, toMermaid, type GraphSpec, type NodeState } from '$lib/server/graphspec';

// ——— Process diagram rendering: GraphSpec → mermaid → pele → SVG ———
// Synchronous and pure, so the server renders it inline (API detail payload) for the current
// graph, any past version and the pending draft. Pele emits one `<g class="pele-node …"
// data-id="<mermaid id>">` per node and NO scripts, so interactivity stays outside the SVG:
// this module stamps every node group with `data-node="<graph node key>"` and `data-state`,
// and the page's CSS classes do the rest.

export interface DiagramOptions {
	fontSize?: number;
}

export interface Diagram {
	svg: string;
	width: number;
	height: number;
	/** Node groups that received a `data-node` attribute (0 when the mapping found nothing). */
	nodes: number;
}

const OPEN_TAG = /<[a-zA-Z][^<>]*>/g;
const CLASS_ATTR = /\bclass="([^"]*)"/;
const DATA_ID_ATTR = /\bdata-id="([^"]*)"/;

const escapeAttr = (s: string): string => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * Stamp `data-node="<key>"` and `data-state` on every pele node group. The mapping is the
 * mermaid id pele echoes in `data-id` (see mermaidNodeIds) — attribute order and the shape
 * class do not matter; a group without a known id is left untouched and not counted.
 */
export function tagNodeGroups(
	svg: string,
	ids: ReadonlyMap<string, string>,
	stateMap: Readonly<Record<string, NodeState>> = {}
): { svg: string; tagged: number } {
	const keyByMermaidId = new Map<string, string>();
	for (const [key, id] of ids) keyByMermaidId.set(id, key);
	let tagged = 0;
	const out = svg.replace(OPEN_TAG, (tag) => {
		const cls = CLASS_ATTR.exec(tag)?.[1];
		if (!cls?.split(/\s+/).includes('pele-node')) return tag;
		const key = keyByMermaidId.get(DATA_ID_ATTR.exec(tag)?.[1] ?? '');
		if (key === undefined) return tag;
		tagged++;
		return `${tag.slice(0, -1)} data-node="${escapeAttr(key)}" data-state="${stateMap[key] ?? 'idle'}">`;
	});
	return { svg: out, tagged };
}

/** Render the process graph with pele, themed through toMermaid's state classDefs, and stamp the node groups. Throws PeleError on an unwritable diagram. */
export function renderDiagram(spec: GraphSpec, stateMap: Readonly<Record<string, NodeState>> = {}, opts: DiagramOptions = {}): Diagram {
	const r = render(toMermaid(spec, stateMap), { fontSize: opts.fontSize ?? 13 });
	const { svg, tagged } = tagNodeGroups(r.svg, mermaidNodeIds(spec), stateMap);
	return { svg, width: r.width, height: r.height, nodes: tagged };
}

/** The always-visible diagram must never blank the page: a render failure becomes this placeholder. */
export function placeholderDiagram(message: string, err?: unknown): Diagram {
	const detail = err instanceof PeleError ? `line ${err.line}: ${err.snippet}` : err instanceof Error ? err.message : '';
	const text = escapeAttr(`${message}${detail ? ` — ${detail}` : ''}`);
	return {
		svg: `<svg xmlns="http://www.w3.org/2000/svg" class="pele pele-placeholder" viewBox="0 0 420 64" width="420" height="64" role="img" aria-label="Diagram unavailable"><rect x="1" y="1" width="418" height="62" rx="6" fill="#f4f4f5" stroke="#e4e4e7"/><text x="14" y="26" font-size="13" fill="#18181b" font-family="system-ui, sans-serif">Diagram unavailable</text><text x="14" y="46" font-size="11" fill="#71717a" font-family="ui-monospace, monospace">${text.slice(0, 160)}</text></svg>`,
		width: 420,
		height: 64,
		nodes: 0
	};
}
