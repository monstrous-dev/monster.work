// The class joiner behind the ui/ components. Two behaviours, both tiny:
//   • clsx — false, null, undefined and '' drop out, nested arrays flatten;
//   • the one bit of tailwind-merge this kit needs — when two classes of the same variant group
//     are present, the later one wins, so a caller's `class` can re-style a component's default
//     (a `<Button variant="outline" class="ui-btn-ghost" />` really is a ghost button).
// Anything outside the groups below is kept as written and in order.

const GROUPS: ReadonlyArray<ReadonlySet<string>> = [
	new Set([
		'ui-btn-default',
		'ui-btn-outline',
		'ui-btn-ghost',
		'ui-btn-destructive',
		'ui-btn-destructive-outline',
		'ui-btn-link'
	]),
	new Set(['ui-btn-sm', 'ui-btn-lg', 'ui-btn-icon']),
	new Set(['ui-badge-default', 'ui-badge-secondary', 'ui-badge-outline', 'ui-badge-tag', 'ui-badge-tag-rounded']),
	new Set(['ui-alert-default', 'ui-alert-ok', 'ui-alert-warn', 'ui-alert-destructive'])
];

type Input = string | false | null | undefined | ReadonlyArray<Input>;

// Array.isArray alone does not rule a readonly array out of the else branch.
const isList = (part: Input): part is ReadonlyArray<Input> => Array.isArray(part);

function flatten(parts: ReadonlyArray<Input>, out: string[]): void {
	for (const part of parts) {
		if (!part) continue;
		if (isList(part)) flatten(part, out);
		else out.push(...part.split(/\s+/).filter(Boolean));
	}
}

export function cn(...parts: ReadonlyArray<Input>): string {
	const tokens: string[] = [];
	flatten(parts, tokens);
	const groupOf = new Map<string, number>();
	for (const set of GROUPS) for (const name of set) groupOf.set(name, GROUPS.indexOf(set));
	const kept: string[] = [];
	for (const token of tokens) {
		const group = groupOf.get(token);
		if (group === undefined) {
			kept.push(token);
			continue;
		}
		// a later class of the same group replaces the earlier one, in place
		const at = kept.findIndex((k) => groupOf.get(k) === group);
		if (at === -1) kept.push(token);
		else kept[at] = token;
	}
	return kept.join(' ');
}
