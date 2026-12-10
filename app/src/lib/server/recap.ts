import type { DatabaseSync, SQLOutputValue } from 'node:sqlite';
import type { PiSessionLike } from '$lib/server/chat';
import { db } from '$lib/server/db';
import { createRecapSession, piReady } from '$lib/server/pi';
import { receiptWarning } from '$lib/server/receipt';
import { getRun, setRecap } from '$lib/server/workitems';
import { DELIVERY_LEVELS, type DeliveryLevel, type RunSummary, type WorkItem, type ZeroshotProfile } from '$lib/types';

// ——— Hamster notes: the run recap every settled item carries (ADR-0014) ———
// A finished run leaves one structured recap on the item — the hamster card's four sections —
// so the item page answers "what happened here?" without replaying a session:
//   ## Source prompt     — the ask, condensed
//   ## Where we are      — the run's outcome in one sentence
//   ## Shorthand update  — what was done / how it was done / why it was done
//   ## Next step         — the immediate next action
// Mechanical like the original hamster: built from the ledger facts through one model one-shot
// (no tools, no session), checked against the template and a 220-word budget, asked once more
// when the model missed, and — when pi is unreachable or off-template twice — replaced by a
// deterministic recap from the same facts. A settled item ALWAYS has a log; the model only makes
// it more readable. Fire-and-forget: a recap failure never fails the run.

export const RECAP_WORD_BUDGET = 220;
export const RECAP_TIMEOUT_MS = 90_000;

/** The ask, as the request carries it: the spec, trimmed to this many characters. */
export const ASK_MAX = 1200;

const TEMPLATE_HEADINGS = ['## Source prompt', '## Where we are', '## Shorthand update', '## Next step'] as const;

// ——— Facts ———

/** The ledger facts one recap is built from — everything the app already knows, no session replay. */
export interface RecapFacts {
	publicId: string;
	title: string;
	/** The spec, trimmed to ASK_MAX characters. */
	ask: string;
	profile: ZeroshotProfile | null;
	targetProject: string | null;
	runId: number;
	runStatus: 'done' | 'review' | 'failed';
	/** What the run amounted to, from its receipt; null when the receipt said nothing. */
	summary: string | null;
	/** Why the run fell short, from its receipt; null on a clean pass. */
	error: string | null;
	/** Why a pass still carries a warning (a settlement miss classified as success-with-warning); null on a clean pass. */
	warning?: string | null;
	startedAt: string;
	finishedAt: string | null;
	deliveryLevel: DeliveryLevel;
}

type RecapRunStatus = RecapFacts['runStatus'];

function isRecapRunStatus(status: RunSummary['status']): status is RecapRunStatus {
	return status === 'done' || status === 'review' || status === 'failed';
}

/** Boil an item and one of its settled runs down to what a recap needs. A `running` run never reaches here. */
export function collectFacts(
	item: Pick<WorkItem, 'publicId' | 'title' | 'spec' | 'profile' | 'targetProject' | 'deliveryLevel'>,
	run: RunSummary
): RecapFacts {
	if (!isRecapRunStatus(run.status)) throw new Error(`run #${run.id} is ${run.status} — nothing to recap yet`);
	return {
		publicId: item.publicId,
		title: item.title,
		ask: item.spec.trim().slice(0, ASK_MAX),
		profile: item.profile,
		targetProject: item.targetProject,
		runId: run.id,
		runStatus: run.status,
		summary: run.summary,
		error: run.error,
		warning: receiptWarning(run.receipt),
		startedAt: run.startedAt,
		finishedAt: run.finishedAt,
		deliveryLevel: item.deliveryLevel
	};
}

// ——— Prompts ———

/** The system prompt, static: the hamster template and the rules, nothing about the run itself. */
export function recapSystemPrompt(): string {
	return [
		'You write the recap of a finished dev-work run for monster.work, a local dev-work app — the "hamster notes" card every settled item carries, so the item page can answer "what happened here?" without replaying anything.',
		'You have no tools and no session: work from the facts you are given and never invent results.',
		'',
		'Write the recap in EXACTLY this markdown template — these four headings, in this order, no extra headings, no code fences, no placeholder text:',
		'',
		'## Source prompt',
		'<the ask, in 1–2 sentences>',
		'',
		'## Where we are',
		'<the outcome, in one sentence>',
		'',
		'## Shorthand update',
		'- **What was done:** …',
		'- **How it was done:** …',
		'- **Why it was done:** …',
		'',
		'## Next step',
		'<the immediate next action, one sentence>',
		'',
		'Rules: at most 200 words in total. Plain prose — no preamble before the first heading, no code fences, no extra headings.'
	].join('\n');
}

/** `45s`, `3m 05s`, `1h 02m` — from the ledger's own timestamps; null when the clock cannot be read. */
export function describeDuration(startedAt: string, finishedAt: string | null): string | null {
	const start = Date.parse(startedAt);
	const end = finishedAt === null ? NaN : Date.parse(finishedAt);
	if (Number.isNaN(start) || Number.isNaN(end) || end < start) return null;
	const total = Math.round((end - start) / 1000);
	if (total < 60) return `${total}s`;
	const minutes = Math.floor(total / 60);
	if (minutes < 60) return `${minutes}m ${String(total % 60).padStart(2, '0')}s`;
	return `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, '0')}m`;
}

/** The user message: the facts as labelled lines, then the instruction. Literal text — no templates expand it. */
export function recapRequest(facts: RecapFacts): string {
	const duration = describeDuration(facts.startedAt, facts.finishedAt);
	return [
		`Item: ${facts.title} (${facts.publicId})`,
		`Ask: ${facts.ask}`,
		`Profile: ${facts.profile ?? 'default'}`,
		`Target project: ${facts.targetProject ?? '(none — the app home)'}`,
		`Run #${facts.runId} outcome: ${facts.runStatus}${facts.error ? ` (error: ${facts.error})` : ''}${facts.warning ? ` (warning: ${facts.warning})` : ''}`,
		`Summary: ${facts.summary ?? '(none)'}`,
		`Duration: ${duration ?? 'unknown'}`,
		`Delivery level: ${facts.deliveryLevel}`,
		'',
		'Write the recap now.'
	].join('\n');
}

// ——— The card ———

/**
 * Normalize a model answer to the canonical card: code fences stripped, anything before the
 * first heading cut, all four headings present and in order — else null. Over the word budget,
 * cut to the budget with an ellipsis.
 */
export function normalizeRecap(text: string): string | null {
	let t = text
		.trim()
		.replace(/^```(?:markdown|md)?\s*/i, '')
		.replace(/```\s*$/i, '')
		.trim();
	const first = t.indexOf(TEMPLATE_HEADINGS[0]);
	if (first > 0) t = t.slice(first);
	const present = TEMPLATE_HEADINGS.filter((h) => t.includes(h));
	if (present.length !== TEMPLATE_HEADINGS.length) return null;
	const at = TEMPLATE_HEADINGS.map((h) => t.indexOf(h));
	if (at.some((v, i) => i > 0 && v <= at[i - 1])) return null;
	const words = t.split(/\s+/).filter(Boolean);
	if (words.length > RECAP_WORD_BUDGET) t = `${words.slice(0, RECAP_WORD_BUDGET).join(' ')}…`;
	return t;
}

/** The ask's first sentence — where the prose ends, not where a version number has a dot. */
function firstSentence(text: string): string {
	const t = text.trim();
	const m = /^[^.!?\n]*[.!?](?=\s|$)/.exec(t);
	const sentence = m ? m[0] : (t.split('\n')[0] ?? t);
	return sentence.length > 200 ? `${sentence.slice(0, 200)}…` : sentence;
}

/** The deterministic fallback — assembled from the facts alone, always on template. */
export function deterministicRecap(facts: RecapFacts): string {
	const where =
		facts.runStatus === 'failed'
			? `Run #${facts.runId} failed${facts.error ? `: ${facts.error}` : ''}.`
			: facts.runStatus === 'review'
				? `Run #${facts.runId} paused for a review${facts.error ? ` (${facts.error})` : ''}.`
				: facts.warning
					? `Run #${facts.runId} passed with a warning — ${facts.warning}.`
					: facts.deliveryLevel === 'leave-local'
						? `Run #${facts.runId} passed and the item is done.`
						: `Run #${facts.runId} passed; the ${facts.deliveryLevel} delivery waits for your approval.`;
	const duration = describeDuration(facts.startedAt, facts.finishedAt);
	const how = facts.profile ? `${facts.profile} profile` : "zeroshot's default config";
	const next =
		facts.runStatus === 'failed'
			? 'Read the failure reason on the item page, then run it again or file a follow-up.'
			: facts.runStatus === 'review' || facts.deliveryLevel !== 'leave-local'
				? 'Approve or reject the delivery on the item page.'
				: 'Nothing left to do — drop a note if something was learned.';
	return [
		'## Source prompt',
		`${facts.title} — ${facts.ask.slice(0, 200)}${facts.ask.length > 200 ? '…' : ''}`,
		'',
		'## Where we are',
		where,
		'',
		'## Shorthand update',
		`- **What was done:** one zeroshot cluster run at ${facts.deliveryLevel} delivery${duration ? ` in ${duration}` : ''}.`,
		`- **How it was done:** ${how} on ${facts.targetProject ?? 'the app home'}.`,
		`- **Why it was done:** ${firstSentence(facts.ask) || facts.title}`,
		'',
		'## Next step',
		next
	].join('\n');
}

// ——— The model one-shot ———

export interface RecapDeps {
	/** A fresh, short-lived session (pi.ts createRecapSession with recapSystemPrompt()). */
	createSession: () => Promise<PiSessionLike>;
	/** False when pi has no credentials — the fallback is used without asking. */
	isReady: () => Promise<boolean>;
}

/**
 * One model attempt. Never throws: a session that cannot be created, a prompt that fails, a
 * reply that never comes, or a provider failure recorded on the message — all read as a miss
 * (null). The session is disposed either way.
 */
async function oneShot(facts: RecapFacts, deps: RecapDeps): Promise<string | null> {
	let session: PiSessionLike;
	try {
		session = await deps.createSession();
	} catch {
		return null;
	}
	try {
		let timer: ReturnType<typeof setTimeout> | undefined;
		const timedOut = await Promise.race([
			// A prompt that rejects is a miss too — read off the messages below; never an unhandled rejection.
			session.prompt(recapRequest(facts), { expandPromptTemplates: false }).then(
				() => false,
				() => false
			),
			new Promise<true>((resolve) => {
				timer = setTimeout(() => resolve(true), RECAP_TIMEOUT_MS);
			})
		]).finally(() => clearTimeout(timer));
		if (timedOut) {
			await session.abort();
			return null;
		}
		// Gotcha #6: a provider failure is recorded on the message, not thrown.
		const failed = [...session.messages].reverse().find((m) => m.role === 'assistant' && m.errorMessage);
		if (failed?.errorMessage) return null;
		return session.getLastAssistantText() ?? null;
	} catch {
		return null;
	} finally {
		session.dispose();
	}
}

/**
 * The recap for one settled run: up to maxAttempts (default 2) model one-shots, each checked
 * against the template; the deterministic recap when pi is not ready or every attempt missed.
 * Never throws.
 */
export async function generateRecap(
	facts: RecapFacts,
	deps: RecapDeps,
	opts: { maxAttempts?: number } = {}
): Promise<{ recap: string; source: 'model' | 'fallback' }> {
	const fallback = { recap: deterministicRecap(facts), source: 'fallback' } as const;
	let ready: boolean;
	try {
		ready = await deps.isReady();
	} catch {
		return fallback;
	}
	if (!ready) return fallback;
	const attempts = opts.maxAttempts ?? 2;
	for (let i = 0; i < attempts; i++) {
		const text = await oneShot(facts, deps);
		const recap = text === null ? null : normalizeRecap(text);
		if (recap) return { recap, source: 'model' };
	}
	return fallback;
}

// ——— Wiring ———

/** What the zeroshot adapter calls when a run settles — the shape writeRecapForRun has. */
export type RecapWriter = (runId: number, database: DatabaseSync) => Promise<string | null>;

type RecapItem = Pick<WorkItem, 'id' | 'publicId' | 'title' | 'spec' | 'profile' | 'targetProject' | 'deliveryLevel'>;

/** The recap's slice of the item row — read directly, so a closed (soft-deleted) item still gets its recap. */
function itemForRecap(row: Record<string, SQLOutputValue>): RecapItem {
	const level = String(row.deliveryLevel ?? '');
	return {
		id: Number(row.id),
		publicId: String(row.publicId ?? ''),
		title: String(row.title ?? ''),
		spec: String(row.spec ?? ''),
		profile: (row.profile ?? null) as ZeroshotProfile | null,
		targetProject: row.targetProject === null || row.targetProject === undefined ? null : String(row.targetProject),
		deliveryLevel: (DELIVERY_LEVELS as readonly string[]).includes(level) ? (level as DeliveryLevel) : 'leave-local'
	};
}

/**
 * Write the recap for a settled run onto its item — the fire-and-forget entry. Null when the run
 * is missing or not done/review/failed (a running run gets nothing yet). Deleted items are
 * fine: the row is still there. Never throws: a recap failure must never fail a run.
 */
export async function writeRecapForRun(
	runId: number,
	database: DatabaseSync = db(),
	deps?: RecapDeps
): Promise<string | null> {
	try {
		const run = getRun(runId, database);
		if (!run || !isRecapRunStatus(run.status)) return null;
		const row = database.prepare('SELECT * FROM work_items WHERE id = ?').get(run.workItemId);
		if (!row) return null;
		const facts = collectFacts(itemForRecap(row), run);
		// Built here, not at the call site's default: the pi session is only ever created when it is used.
		const d = deps ?? { createSession: () => createRecapSession(recapSystemPrompt()), isReady: () => piReady() };
		const { recap } = await generateRecap(facts, d);
		setRecap(run.workItemId, recap, database);
		return recap;
	} catch {
		return null;
	}
}
