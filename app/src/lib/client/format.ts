import { STATUS_LABEL } from '$lib/types';
import type {
	ZeroshotProfile,
	BoardItem,
	DeliveryLevel,
	ErrorReason,
	ItemEventKind,
	UrgentReason,
	WorkItemStatus,
	ZeroshotReceipt
} from '$lib/types';

/** "just now", "3 min ago", "2 h ago", else the ISO date — list and header timestamps. */
export function timeAgo(iso: string, now = Date.now()): string {
	const ms = now - Date.parse(iso);
	if (!Number.isFinite(ms)) return iso;
	if (ms < 45_000) return 'just now';
	const min = Math.round(ms / 60_000);
	if (min < 60) return `${min} min ago`;
	const h = Math.round(ms / 3_600_000);
	if (h < 24) return `${h} h ago`;
	const d = Math.round(ms / 86_400_000);
	if (d < 14) return `${d} d ago`;
	return iso.slice(0, 10);
}

/** "41s", "12m 30s", "1h 05m" — run durations; null and unfinished values read as "—". */
export function fmtDuration(fromIso: string | null, toIso: string | null): string {
	if (!fromIso || !toIso) return '—';
	const ms = Date.parse(toIso) - Date.parse(fromIso);
	if (!Number.isFinite(ms) || ms < 0) return '—';
	const s = Math.round(ms / 1_000);
	const h = Math.floor(s / 3_600);
	const m = Math.floor((s % 3_600) / 60);
	const sec = s % 60;
	if (h > 0) return `${h}h ${String(m).padStart(2, '0')}m`;
	if (m > 0) return `${m}m ${String(sec).padStart(2, '0')}s`;
	return `${sec}s`;
}

// ——— Labels for the mailbox ———

/** The status badge's words (chief's "in review" reads better than the bare status). */
export const statusLabel = (status: WorkItemStatus): string => STATUS_LABEL[status] ?? status;

export const DELIVERY_LABEL: Record<DeliveryLevel, string> = {
	'leave-local': 'leave local',
	push: 'push',
	pr: 'pull request',
	ship: 'ship'
};

/** The levels this build can actually deliver (delivery.ts): `pr` and `ship` have no adapter yet, so the picker offers only what is wired. */
export const DELIVERY_WIRED: readonly DeliveryLevel[] = ['leave-local', 'push'];

/** What Approve does at a level, in one honest sentence — the gate's detail line and no more than the engine does. */
export function deliveryGateDetail(level: DeliveryLevel): string {
	if (level === 'push')
		return "The run passed. Approve commits the project's working tree and pushes to its upstream; reject sends it back to the queue.";
	if (level === 'pr' || level === 'ship')
		return `This build has no ${DELIVERY_LABEL[level]} adapter yet — approving commits locally and marks the item done; nothing leaves the machine. Reject sends it back to the queue.`;
	return 'The run passed. Nothing leaves the machine until you approve; reject sends it back to the queue.';
}

/** The feed's kind labels (ADR-0012: milestones only). */
export const EVENT_LABEL: Record<ItemEventKind, string> = {
	passed: 'passed',
	failed: 'failed',
	'awaiting-approval': 'awaiting approval',
	'node-passed': 'node passed',
	'node-rejected': 'node rejected',
	repair: 'repair',
	note: 'note'
};

export const ERROR_LABEL: Record<ErrorReason, string> = {
	'run-failed': 'the last run failed',
	'run-refused': 'the run was refused'
};

/** The urgent reason line under a row — the first reason that holds, in words ("awaiting approval", "needs a pick", "blocked by Fix login"). */
export function urgentLine(
	item: Pick<BoardItem, 'urgent' | 'blockedBy' | 'blocks'>,
	titles: ReadonlyMap<string, string> = new Map()
): string | null {
	const [first] = item.urgent;
	if (!first) return null;
	const name = (id: string) => titles.get(id) ?? id.slice(0, 8);
	switch (first) {
		case 'awaiting-approval':
			return 'awaiting your approval';
		case 'needs-pick':
			return 'needs a pick — classify it';
		case 'classifying-stalled':
			return 'classifying is stuck — no proposal';
		case 'blocked':
			return `blocked by ${item.blockedBy.map(name).join(', ')}`;
		case 'blocking':
			return `holds up ${item.blocks.length === 1 ? name(item.blocks[0]) : `${item.blocks.length} items`}`;
	}
}

/** The error line under a row: the item's own note, else the reason. */
export function errorLine(item: Pick<BoardItem, 'errors' | 'lastRunNote'>): string | null {
	if (item.errors.length === 0) return null;
	return item.lastRunNote ?? ERROR_LABEL[item.errors[0]];
}

/** The profile chip: `default` when nothing is chosen. */
export const profileLabel = (profile: string | null): string => profile ?? 'default';

/**
 * What each named profile runs, in one line — engine truth from the cluster configs in
 * src/lib/server/profiles (ADR-0021). Shown where the profile is chosen and shown, so a developer
 * knows what will run before it runs.
 */
export const PROFILE_RECIPE: Record<string, string> = {
	default: "zeroshot's own default cluster config — no profile flag is passed",
	bugfix: 'Debug Workflow — a planner scopes the fix, a worker implements it, a validator checks the result',
	feature: 'Worker + Validator — one worker builds it, a validator can reject and loop the work',
	chore: 'Single Worker — one worker, one pass, a small token budget'
};

export const profileRecipe = (profile: string | null): string =>
	PROFILE_RECIPE[profileLabel(profile)] ?? PROFILE_RECIPE.default;

// ——— The approval gate ———

export type ApprovalPanel =
	{ kind: 'delivery'; headline: string; detail: string } | { kind: 'review'; headline: string; detail: string };

/**
 * Which approval panel the work page shows, from the item's state alone: the delivery gate when
 * a passing run waits on a level beyond leave-local, a plain review when the run itself paused,
 * nothing when the item is not in review.
 */
export function approvalPanel(item: {
	status: string;
	deliveryLevel: DeliveryLevel;
	latestRun: { status: string } | null;
}): ApprovalPanel | null {
	if (item.status !== 'review') return null;
	if (item.latestRun?.status === 'done' && item.deliveryLevel !== 'leave-local') {
		return {
			kind: 'delivery',
			headline: `Delivery ${DELIVERY_LABEL[item.deliveryLevel]} awaits your yes`,
			detail: deliveryGateDetail(item.deliveryLevel)
		};
	}
	return {
		kind: 'review',
		headline: 'The run paused for a review',
		detail: 'Read the receipt and the ledger below. Approve marks the item done; reject sends it back to the queue.'
	};
}

/** The reasons a row is urgent, for a title attribute. */
export function urgentTitle(reasons: readonly UrgentReason[]): string {
	return reasons.length ? `Urgent: ${reasons.join(', ')}` : '';
}

/** The receipt as label/value rows for the ledger's readable block: the fields the app knows first, then any other scalar the CLI wrote. */
export function receiptRows(receipt: ZeroshotReceipt | null): Array<[string, string]> {
	if (!receipt) return [];
	const known: Array<[string, unknown]> = [
		['Run id', receipt.runId ?? receipt.clusterId],
		['Outcome', receipt.outcome ?? receipt.status],
		['Code', receipt.code],
		['Kind', receipt.kind],
		['Terminal owner', receipt.terminalOwner],
		['Retryable', receipt.retryable],
		['Provider', receipt.provider]
	];
	const seen = new Set([
		'runId',
		'clusterId',
		'outcome',
		'status',
		'code',
		'kind',
		'terminalOwner',
		'retryable',
		'provider',
		'summary',
		'result',
		'error',
		'schema',
		'diagnostic',
		'telemetry'
	]);
	const rows: Array<[string, string]> = [];
	for (const [label, v] of known) if (v !== undefined && v !== null && v !== '') rows.push([label, String(v)]);
	for (const [k, v] of Object.entries(receipt)) {
		if (seen.has(k)) continue;
		if (v === null || v === undefined) continue;
		if (typeof v === 'object') continue;
		rows.push([k, String(v)]);
	}
	return rows;
}

// ——— work type slugs (chief parity) ———

/** URL slug: the profile key with bugfix spelled the way people say it. */
export const slugFor = (key: ZeroshotProfile): string => (key === 'bugfix' ? 'bug-fix' : key);

/** The profile key behind a /work-types/[slug] URL. */
export function keyForSlug(slug: string): ZeroshotProfile | null {
	const key = (slug === 'bug-fix' ? 'bugfix' : slug) as ZeroshotProfile;
	return (['default', 'bugfix', 'feature', 'chore'] as const).includes(key) ? key : null;
}
