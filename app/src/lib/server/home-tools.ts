import { Type } from 'typebox';
import type { BoardCounts, RunSummary, WorkItem, WorkItemDetail } from '$lib/types';
import { defineTool, type AgentToolResult, type ToolDefinition } from '@earendil-works/pi-coding-agent';
import { acceptIntake } from '$lib/server/intake';
import { boardCounts, getWorkItemDetail, listWorkItems } from '$lib/server/workitems';
import { probeZeroshot, startZeroshotRun } from '$lib/server/zeroshot';

// ——— The home chat's tools (ADR-0020 + ADR-0021): the conductor's reach ———
// pi can see the ledger, read and file work, and launch runs — and nothing else. No filesystem,
// no shell: work runs through zeroshot, never through this session. Each tool returns a one-line
// `content` (what pi sees and the action chip shows) plus `details` for anything richer.

/** The model-facing text; the UI's action chip reads the same line from the `tool` event. */
const say = (text: string) => [{ type: 'text' as const, text }];

/**
 * The 5 tools, safe by construction. `noTools: "builtin"` in the home session disables read/bash/
 * edit/write (the only built-ins in the default set) while these register and activate on their own.
 */
const ListParams = Type.Object({ status: Type.Optional(Type.String()) });
const IdParams = Type.Object({ publicId: Type.String() });
const FileParams = Type.Object({
	title: Type.String(),
	spec: Type.String(),
	targetProject: Type.Optional(Type.String()),
	profile: Type.Optional(Type.String())
});

type Listed = { publicId: string; title: string; status: string };

export const homeTools: ToolDefinition[] = [
	defineTool<Record<never, never>, BoardCounts>({
		name: 'ledger_summary',
		label: 'Ledger summary',
		description:
			'Count the work items by status (intake, running, review, done, failed). Use this to answer questions about how much work is open or running.',
		parameters: Type.Object({}),
		async execute() {
			const c = boardCounts();
			const detail = `${c.total} item(s): ${c.intake} intake, ${c.running} running, ${c.review} in review, ${c.done} done, ${c.failed} failed`;
			return { content: say(detail), details: c, structuredContent: JSON.parse(JSON.stringify(c)) as never };
		}
	}),
	defineTool<typeof ListParams, Listed[]>({
		name: 'list_items',
		label: 'List work items',
		description:
			'List the most recent work items, optionally filtered by status (one of intake, running, review, done, failed). Returns publicId, status and title.',
		parameters: ListParams,
		async execute(_id, params) {
			const all = listWorkItems();
			const items = params.status ? all.filter((i) => i.status === params.status) : all;
			const lines = items
				.slice(0, 20)
				.map((i) => `${i.publicId}  [${i.status}]  ${i.title}`)
				.join('\n');
			const detail = lines || 'no items';
			return { content: say(detail), details: items.map((i) => ({ publicId: i.publicId, title: i.title, status: i.status })) };
		}
	}),
	defineTool<typeof IdParams, WorkItemDetail | null>({
		name: 'get_item',
		label: 'Read a work item',
		description: 'Read one work item by its publicId: title, status, profile, target project, spec and latest run.',
		parameters: IdParams,
		async execute(_id, params) {
			const item = getWorkItemDetail(params.publicId);
			if (!item) {
				return { content: say(`no item with publicId "${params.publicId}"`), details: null, isError: true };
			}
			const run = item.latestRun ? ` · last run: ${item.latestRun.status}` : '';
			const detail = [
				`# ${item.title}`,
				`status: ${item.status}${run}`,
				`profile: ${item.profile ?? 'default'}`,
				`project: ${item.targetProject ?? '(none)'}`,
				'',
				item.spec
			].join('\n');
			return { content: say(detail), details: item };
		}
	}),
	defineTool<typeof FileParams, WorkItem | null>({
		name: 'file_work',
		label: 'File a work item',
		description:
			'Create a work item from a title, a spec (the work in plain words), and an optional target project and zeroshot profile (default, bugfix, feature or chore). Use it once the person has said enough to file — ask first if the spec is too thin.',
		parameters: FileParams,
		async execute(_id, params) {
			const outcome = acceptIntake({
				title: params.title,
				spec: params.spec,
				targetProject: params.targetProject,
				profile: params.profile
			});
			if (!outcome.ok) return { content: say(outcome.error), details: null, isError: true };
			return {
				content: say(`Filed "${outcome.item.title}" (${outcome.item.status}) → /work/${outcome.item.publicId}`),
				details: outcome.item,
				structuredContent: { publicId: outcome.item.publicId, title: outcome.item.title }
			};
		}
	}),
	defineTool<typeof IdParams, RunSummary | null>({
		name: 'run_item',
		label: 'Run a work item',
		description:
			'Launch a zeroshot run for a work item by its publicId. Needs the zeroshot CLI on PATH. One run at a time per item.',
		parameters: IdParams,
		async execute(_id, params) {
			const item = getWorkItemDetail(params.publicId);
			if (!item) return { content: say(`no item with publicId "${params.publicId}"`), details: null, isError: true };
			if (!probeZeroshot()) {
				return {
					content: say('zeroshot CLI not on PATH — install @the-open-engine/zeroshot (v7.x)'),
					details: null,
					isError: true
				};
			}
			const { run } = startZeroshotRun(item);
			return {
				content: say(`Started a zeroshot run for "${item.title}" → /work/${item.publicId}`),
				details: run,
				structuredContent: { publicId: item.publicId, runId: run.runId }
			};
		}
	})
];
