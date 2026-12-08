// ——— The filing form's structured spec (2026-12-08) ———
// Goal, Requirements, Criteria: three fields the person fills, composed into the item's spec as
// markdown sections — the shape the demo items ship in and the shape an LLM reads to suggest a
// title and description later. Pure, so the form and the tests share one definition.

export interface SpecFields {
	goal: string;
	requirements: string;
	criteria: string;
}

/** One textarea's lines, dash-prefixed or plain — bullets either way. */
export function fieldLines(raw: string): string[] {
	return raw
		.split(/\r?\n/)
		.map((line) => line.replace(/^\s*[-*•]\s*/, '').trim())
		.filter(Boolean);
}

/** The item's spec: `## Goal`, `## Requirements` (bulleted), `## Criteria` (bulleted). */
export function composeSpecFields(fields: SpecFields): string {
	const out: string[] = [];
	if (fields.goal.trim()) {
		out.push('## Goal', fields.goal.trim(), '');
	}
	const req = fieldLines(fields.requirements);
	if (req.length > 0) {
		out.push('## Requirements', ...req.map((r) => `- ${r}`), '');
	}
	const crit = fieldLines(fields.criteria);
	if (crit.length > 0) {
		out.push('## Criteria', ...crit.map((c) => `- ${c}`), '');
	}
	return out.join('\n').trim();
}

/**
 * A title from the goal, for filing without one: the first sentence's first words, clipped.
 * The LLM can suggest a better one later — this is only the ledger's placeholder.
 */
export function deriveTitle(goal: string, max = 80): string {
	const firstSentence = goal.trim().split(/[.!?]/)[0] ?? '';
	const words = firstSentence.trim().split(/\s+/).slice(0, 12).join(' ');
	if (!words) return 'Untitled work';
	return words.length > max ? `${words.slice(0, max - 1)}…` : words;
}
