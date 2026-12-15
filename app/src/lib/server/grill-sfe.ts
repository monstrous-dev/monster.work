import { findRegisteredProject } from '$lib/server/projects';
import { readSfeMapSafe, sfeContextText, SFE_FRESH_MS } from '$lib/server/sfe';
import { enqueueSfeScan } from '$lib/server/sfe-jobs';
import { isSfeToolEnabled } from '$lib/server/tools';
import type { GrillSfeContext } from '$lib/server/grill';

// ——— What the SFE tool tells the grilling session ———
// When the tool is ON the item is auto-assigned from the project map, so grilling must not spend
// questions on SFE; when it is OFF grilling has to figure the Surface · Core Feature · Entity out
// with the person. Either way the project's existing map (if any) rides as context — and when the
// tool is on, a missing/stale map is refreshed in the background instead of blocking the grilling.

const ON_INSTRUCTION = [
	'The SFE composition tool is ON: this work item will be automatically assigned a Surface, a Core Feature and an Entity from the project composition map.',
	'Do NOT ask the person which surface, feature or entity the work belongs to — focus on scope, requirements, constraints and acceptance criteria.'
].join('\n');

const OFF_INSTRUCTION = [
	"The SFE composition tool is OFF: grilling must determine the work item's composition attachment with the person.",
	'Include questions that pin down all three: the Surface (the user-facing area it touches), the Core Feature (the capability it adds or changes) and the Entity (the named thing it reads or changes).',
	'Phrase them concretely — offer likely names from the project composition context when one is given.',
	'Keep the whole reply to 3 to 5 questions; combine two SFE questions into one when needed.'
].join('\n');

const NO_TARGET_OFF =
	'The work item has no target project yet. Ask which Surface, Core Feature and Entity the work belongs to in plain words (one question can cover surface/feature and another the entity).';

export function grillSfeContext(input: {
	spec: string;
	title?: string;
	targetProject?: string;
}): GrillSfeContext | null {
	const enabled = isSfeToolEnabled();
	const target = input.targetProject?.trim();
	const project = target ? findRegisteredProject(target) : null;
	let context = '';
	let mapText = '';
	if (project) {
		const map = readSfeMapSafe(project.path);
		if (enabled) {
			const age = map ? Date.now() - (Date.parse(map.generatedAt) || 0) : Infinity;
			if (age > SFE_FRESH_MS) {
				try {
					enqueueSfeScan(
						{ projectId: project.id, projectName: project.name, projectPath: project.path },
						map ? 'stale-refresh' : 'grill'
					);
				} catch {
					/* a refresh is best-effort */
				}
			}
		}
		try {
			mapText = sfeContextText(map);
		} catch {
			mapText = '';
		}
		context = [
			`Target project: ${project.name} (${project.path})`,
			mapText || 'No composition map exists for this project yet.'
		].join('\n');
	} else if (target) {
		context = `Target project: ${target} (not registered — no composition map).`;
	}

	if (enabled) {
		return { enabled: true, instruction: ON_INSTRUCTION, context: context || '' };
	}
	return {
		enabled: false,
		instruction: project || target ? OFF_INSTRUCTION : `${OFF_INSTRUCTION}\n${NO_TARGET_OFF}`,
		context: context || ''
	};
}
