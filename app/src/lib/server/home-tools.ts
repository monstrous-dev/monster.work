import { Type } from 'typebox';
import type {
	BoardCounts,
	DeliveryLevel,
	ProjectWithInsights,
	RunSummary,
	WorkItem,
	WorkItemDetail,
	ZeroshotProfile
} from '$lib/types';
import { DELIVERY_LEVELS, STATUS_LABEL, ZEROSHOT_PROFILES } from '$lib/types';
import { defineTool, type ToolDefinition } from '@earendil-works/pi-coding-agent';
import { listProjectsWithInsights } from '$lib/server/projects';
import { acceptIntake } from '$lib/server/intake';
import { listTab, readBoard } from '$lib/server/inbox';
import { INBOX_TABS, type ItemTab } from '$lib/tabs';
import { boardCounts, getWorkItemDetail, setDeliveryLevel } from '$lib/server/workitems';
import { probeZeroshot, runZeroshot, startZeroshotRun } from '$lib/server/zeroshot';
import { addSteering } from '$lib/server/steering';
import { startDevServer, stopDevServer, type DevServerRow } from '$lib/server/devserver';

// ——— The home chat's tools (ADR-0020 + ADR-0021): the conductor's reach ———
// pi can see the ledger, read and file work, choose how it is delivered and launch runs — and
// nothing else. No filesystem, no shell: work runs through zeroshot, never through this session.
// Each tool returns a one-line `content` (what pi sees and the action chip shows) plus `details`
// for anything richer.

/** The model-facing text; the UI's action chip reads the same line from the `tool` event. */
const say = (text: string) => [{ type: 'text' as const, text }];

/** The 6 tools, safe by construction. `noTools: "builtin"` in the home session disables read/bash/edit/write (the only built-ins in the default set) while these register and activate on their own. */
const ListParams = Type.Object({
	status: Type.Optional(Type.String()),
	project: Type.Optional(Type.String()),
	limit: Type.Optional(Type.Number())
});
const IdParams = Type.Object({ publicId: Type.String() });
const DeliveryParams = Type.Object({
	publicId: Type.String(),
	level: Type.Union(DELIVERY_LEVELS.map((l) => Type.Literal(l)))
});
const FileParams = Type.Object({
	title: Type.String(),
	spec: Type.String(),
	targetProject: Type.Optional(Type.String()),
	profile: Type.Optional(Type.Union(ZEROSHOT_PROFILES.map((p) => Type.Literal(p)))),
	deliveryLevel: Type.Optional(Type.Union(DELIVERY_LEVELS.map((l) => Type.Literal(l)))),
	blockedBy: Type.Optional(Type.Array(Type.String()))
});

type Listed = { publicId: string; title: string; status: string; urgent: string[]; errors: string[]; unread: boolean };

const known = (v: string, list: ReadonlyArray<string>): boolean => list.includes(v);

/** The run-id parameters every steering tool shares. */
const RunIdParams = Type.Object({ runId: Type.String() });
const ResumeParams = Type.Object({ runId: Type.String(), prompt: Type.String() });
const LogParams = Type.Object({ runId: Type.String(), tail: Type.Optional(Type.Number()) });
const SteerParams = Type.Object({ publicId: Type.String(), note: Type.String() });
const ServeParams = Type.Object({ projectId: Type.Number() });

/** What one blocking zeroshot CLI call returns (runZeroshot's shape). */
interface CliResult {
	ok: boolean;
	stdout: string;
	stderr: string;
}

/** `zeroshot resume` returns promptly (the resumed cluster runs detached) — but never hang the conductor. */
const RESUME_TIMEOUT_MS = 15_000;

export const HOME_TOOL_NAMES = [
	'ledger_summary',
	'list_items',
	'list_projects',
	'get_item',
	'file_work',
	'set_delivery',
	'run_item',
	'resume_run',
	'stop_run',
	'run_status',
	'run_logs',
	'add_steering',
	'serve_project',
	'stop_project_server'
] as const;

export const homeTools: ToolDefinition[] = [
	defineTool<Record<never, never>, BoardCounts>({
		name: 'ledger_summary',
		label: 'Ledger summary',
		description:
			'Count the work items by status (captured, classifying, queued, running, review, done, failed, dropped) and how many are unread. Use this to answer questions about how much work is open, running or waiting.',
		parameters: Type.Object({}),
		async execute() {
			const c = boardCounts();
			const detail = `${c.total} item(s): ${c.captured} captured, ${c.classifying} classifying, ${c.queued} queued, ${c.running} running, ${c.review} in review, ${c.done} done, ${c.failed} failed, ${c.dropped} closed${c.unread ? ` · ${c.unread} unread` : ''}`;
			return { content: say(detail), details: c, structuredContent: JSON.parse(JSON.stringify(c)) as never };
		}
	}),
	defineTool<Record<never, never>, ProjectWithInsights[]>({
		name: 'list_projects',
		label: 'List registered projects',
		description:
			'List the registered projects: name, folder, ledger facts (active items, total items, runs, failed runs, last activity) and whether they have a composition (SFE) map. Work may only be filed or run against a REGISTERED project — check here before naming a target.',
		parameters: Type.Object({}),
		async execute() {
			const rows = listProjectsWithInsights();
			const detail = rows.length
				? rows
						.map((p) => {
							const sfe = p.sfe?.exists
								? ` · SFE map: ${p.sfe.surfaces} surfaces, ${p.sfe.features} core features, ${p.sfe.entities} entities (.monster/sfe.json)`
								: ' · no SFE map yet';
							return `${p.name} — ${p.path} (active ${p.activeItems}/${p.totalItems} items, ${p.runs} runs, ${p.failedRuns} failed${sfe})`;
						})
						.join('\n')
				: 'no projects registered yet — ask the person to register one at /projects';
			return { content: say(detail), details: rows, structuredContent: JSON.parse(JSON.stringify(rows)) as never };
		}
	}),
	defineTool<typeof ListParams, Listed[]>({
		name: 'list_items',
		label: 'List work items',
		description:
			'List work items, newest first. Optional status: a tab name — "urgent" (needs your input), "errors" (failed or refused), "open", "in-progress", "in-review", "done", "closed" — or an exact status (captured, classifying, queued, running, review, done, failed, dropped). Optional project scopes to one target path. Returns publicId, status, title and why an item is urgent.',
		parameters: ListParams,
		async execute(_id, params) {
			if (params.status && !known(params.status, INBOX_TABS) && !known(params.status, Object.keys(STATUS_LABEL))) {
				return {
					content: say(`unknown status "${params.status}" — one of ${INBOX_TABS.join(', ')}`),
					details: [],
					isError: true
				};
			}
			const tab =
				params.status && known(params.status, INBOX_TABS) && params.status !== 'feed'
					? (params.status as ItemTab)
					: null;
			let items = tab ? listTab(tab, { project: params.project }) : readBoard({ project: params.project });
			if (params.status && !tab) items = items.filter((i) => i.status === params.status);
			const shown = items.slice(0, Math.min(50, Math.max(1, Math.round(params.limit ?? 20))));
			const flags = (i: (typeof items)[number]) =>
				[
					...i.urgent.map((u) => `urgent: ${u}`),
					...i.errors.map((e) => `error: ${e}`),
					...(i.unread ? ['unread'] : [])
				].join(', ');
			const lines = shown.map((i) => `${i.publicId}  [${i.status}]  ${i.title}${flags(i) ? `  (${flags(i)})` : ''}`);
			const detail = lines.join('\n') || `no items${params.status ? ` with status "${params.status}"` : ''}`;
			return {
				content: say(detail),
				details: shown.map((i) => ({
					publicId: i.publicId,
					title: i.title,
					status: i.status,
					urgent: [...i.urgent],
					errors: [...i.errors],
					unread: i.unread
				}))
			};
		}
	}),
	defineTool<typeof IdParams, WorkItemDetail | null>({
		name: 'get_item',
		label: 'Read a work item',
		description:
			'Read one work item by its publicId: title, status, profile, target project, delivery level, dependencies, the classification proposal, whether it awaits an approval, the hamster recap, its runs and the spec.',
		parameters: IdParams,
		async execute(_id, params) {
			const item = getWorkItemDetail(params.publicId);
			if (!item) {
				return { content: say(`no item with publicId "${params.publicId}"`), details: null, isError: true };
			}
			const run = item.latestRun ? ` · last run: ${item.latestRun.status}` : '';
			const gate =
				item.status === 'review'
					? item.latestRun?.status === 'done'
						? `awaiting approval — delivery ${item.deliveryLevel} needs your yes`
						: 'in review — the run paused for a review'
					: null;
			const proposal = item.proposal
				? item.proposal.profile
					? `proposed ${item.proposal.profile} → ${item.proposal.targetProject ?? '(no target project)'}${item.proposal.rationale ? ` — ${item.proposal.rationale}` : ''}`
					: `needs a manual pick${item.proposal.error ? ` — ${item.proposal.error}` : ''}`
				: null;
			const detail = [
				`# ${item.title}`,
				`status: ${item.status}${run}${item.unread ? ' · unread' : ''}`,
				`profile: ${item.profile ?? 'default'}`,
				`project: ${item.targetProject ?? '(none)'}`,
				`delivery: ${item.deliveryLevel}${gate ? ` — ${gate}` : ''}`,
				...(item.blockedBy.length ? [`blocked by: ${item.blockedBy.join(', ')}`] : []),
				...(item.blocks.length ? [`blocks: ${item.blocks.join(', ')}`] : []),
				...(item.lastRunNote ? [`last note: ${item.lastRunNote}`] : []),
				...(item.urgent.length ? [`urgent: ${item.urgent.join(', ')}`] : []),
				...(item.errors.length ? [`errors: ${item.errors.join(', ')}`] : []),
				...(proposal ? [`proposal: ${proposal}`] : []),
				`runs: ${item.runs.length}`,
				...(item.recap ? ['', '## Hamster notes', item.recap] : []),
				'',
				'## Spec',
				item.spec
			].join('\n');
			return { content: say(detail), details: item };
		}
	}),
	defineTool<typeof FileParams, WorkItem | null>({
		name: 'file_work',
		label: 'File a work item',
		description:
			'Create a work item from a title, a spec (the work in plain words), and optional target project, zeroshot profile (default, bugfix, feature, chore), delivery level (leave-local, push, pr, ship) and blockedBy (publicIds of items it waits on). Use it once the person has said enough to file — ask first if the spec is too thin.',
		parameters: FileParams,
		async execute(_id, params) {
			const outcome = acceptIntake({
				title: params.title,
				spec: params.spec,
				targetProject: params.targetProject,
				profile: params.profile as ZeroshotProfile | undefined,
				deliveryLevel: params.deliveryLevel as DeliveryLevel | undefined,
				blockedBy: params.blockedBy
			});
			if (!outcome.ok) return { content: say(outcome.error), details: null, isError: true };
			return {
				content: say(`Filed "${outcome.item.title}" (${outcome.item.status}) → /work/${outcome.item.publicId}`),
				details: outcome.item,
				structuredContent: { publicId: outcome.item.publicId, title: outcome.item.title }
			};
		}
	}),
	defineTool<typeof DeliveryParams, WorkItem | null>({
		name: 'set_delivery',
		label: 'Set the delivery level',
		description:
			"Choose how a work item's finished work leaves the machine: leave-local (default, no approval), push, pr or ship (each waits for the person's approval after a passing run). Needs the publicId. Refused while the item is running or finished.",
		parameters: DeliveryParams,
		async execute(_id, params) {
			try {
				const item = setDeliveryLevel(params.publicId, params.level as DeliveryLevel);
				return {
					content: say(
						`Delivery for "${item.title}" set to ${item.deliveryLevel}${item.status === 'done' ? ' — the gate is closed, nothing leaves the machine' : ''} → /work/${item.publicId}`
					),
					details: item,
					structuredContent: { publicId: item.publicId, level: params.level }
				};
			} catch (e) {
				return { content: say(e instanceof Error ? e.message : String(e)), details: null, isError: true };
			}
		}
	}),
	defineTool<typeof IdParams, RunSummary | null>({
		name: 'run_item',
		label: 'Run a work item',
		description:
			'Launch a zeroshot run for a work item by its publicId. Needs the zeroshot CLI on PATH. One run at a time per item. The processor starts queued items by itself — use this to run something now, or to retry a failed item.',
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
	}),
	// ——— The workbench's steering tools (spec §8): iterate on runs and previews ———
	defineTool<typeof ResumeParams, CliResult | null>({
		name: 'resume_run',
		label: 'Resume a run with a note',
		description:
			'Resume a failed or settled zeroshot run with the person\'s prompt: `zeroshot resume <runId> "<prompt>"`. This is how a message reaches a settled run — a RUNNING cluster cannot be messaged (it takes no stdin); say so and offer add_steering instead.',
		parameters: ResumeParams,
		async execute(_id, params) {
			if (!probeZeroshot()) {
				return {
					content: say('zeroshot CLI not on PATH — install @the-open-engine/zeroshot (v7.x)'),
					details: null,
					isError: true
				};
			}
			const r = runZeroshot(['resume', params.runId, params.prompt], RESUME_TIMEOUT_MS);
			if (!r.ok) {
				return {
					content: say(
						`resume failed: ${r.stderr.trim().slice(-300) || r.stdout.trim().slice(-300) || 'unknown error'}`
					),
					details: r,
					isError: true
				};
			}
			return { content: say(`Resumed run ${params.runId} with your note.`), details: r };
		}
	}),
	defineTool<typeof RunIdParams, CliResult>({
		name: 'stop_run',
		label: 'Stop a run',
		description:
			'Gracefully stop a running zeroshot cluster (`zeroshot stop <runId>`). Use when the person wants steering applied now instead of at the next run.',
		parameters: RunIdParams,
		async execute(_id, params) {
			const r = runZeroshot(['stop', params.runId]);
			return {
				content: say(
					r.ok ? `Stopped run ${params.runId}.` : `stop failed: ${r.stderr.trim().slice(-300) || 'unknown error'}`
				),
				details: r,
				isError: !r.ok
			};
		}
	}),
	defineTool<typeof RunIdParams, unknown>({
		name: 'run_status',
		label: 'Run status',
		description:
			'Live status of a zeroshot run (`zeroshot status <runId> --json`): cluster state and per-node progress. Look before claiming anything about a run.',
		parameters: RunIdParams,
		async execute(_id, params) {
			const r = runZeroshot(['status', params.runId, '--json']);
			if (!r.ok)
				return {
					content: say(`status failed: ${r.stderr.trim().slice(-300) || 'unknown error'}`),
					details: r,
					isError: true
				};
			let parsed: unknown = r.stdout;
			try {
				parsed = JSON.parse(r.stdout);
			} catch {
				/* the CLI printed something else — pass it through */
			}
			return { content: say(r.stdout.trim().slice(-400) || '(no output)'), details: parsed };
		}
	}),
	defineTool<typeof LogParams, { lines: string[] }>({
		name: 'run_logs',
		label: 'Run logs',
		description:
			"The last lines of a zeroshot run's output (`zeroshot logs <runId>`). Use to see what a run actually did or why it failed.",
		parameters: LogParams,
		async execute(_id, params) {
			const r = runZeroshot(['logs', params.runId]);
			const lines = r.stdout
				.split(/\r?\n/)
				.filter(Boolean)
				.slice(-Math.max(1, Math.min(100, Math.round(params.tail ?? 20))));
			return { content: say(lines.join('\n') || '(no log lines)'), details: { lines } };
		}
	}),
	defineTool<typeof SteerParams, { note: string } | null>({
		name: 'add_steering',
		label: 'Add a steering note',
		description:
			'Attach the person\'s note to a work item so the NEXT run\'s input carries it as "## Steering notes (from the person)". Honest semantics: a running cluster cannot receive messages — the note applies at the next run. Say that in your reply.',
		parameters: SteerParams,
		async execute(_id, params) {
			const outcome = addSteering(params.publicId, { note: params.note });
			if (!outcome.ok) return { content: say(outcome.error), details: null, isError: true };
			return {
				content: say(
					`Steering note saved for /work/${params.publicId} — it applies at the next run, not to a live cluster.`
				),
				details: { note: outcome.note }
			};
		}
	}),
	defineTool<typeof ServeParams, DevServerRow>({
		name: 'serve_project',
		label: "Start a project's dev server",
		description:
			"Start the project's configured dev command (set on /projects) and report the URL it serves on. The chip in the session opens it in a new browser tab; it runs until stopped.",
		parameters: ServeParams,
		async execute(_id, params) {
			const row = await startDevServer(params.projectId);
			if (row.status === 'failed')
				return { content: say(`dev server failed: ${row.error ?? 'unknown error'}`), details: row, isError: true };
			return { content: say(`Dev server ${row.status} at ${row.url ?? '(no URL yet)'}.`), details: row };
		}
	}),
	defineTool<typeof ServeParams, DevServerRow>({
		name: 'stop_project_server',
		label: "Stop a project's dev server",
		description: "Stop the project's dev server by its recorded pid. Only recorded pids are ever killed.",
		parameters: ServeParams,
		async execute(_id, params) {
			const row = stopDevServer(params.projectId);
			return { content: say(`Dev server stopped (was ${row.url ?? 'without a URL'}).`), details: row };
		}
	})
];
