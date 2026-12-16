import type { DatabaseSync, SQLOutputValue } from 'node:sqlite';
import { z } from 'zod';
import {
	diffSpecs,
	GraphSpecSchema,
	specFromJson,
	specToJson,
	validateSpec,
	type GraphSpec,
	type SpecDiff
} from '$lib/server/graphspec';
import { db } from '$lib/server/db';
import { env } from '$lib/server/env';
import { placeholderDiagram, renderDiagram, type Diagram } from '$lib/server/pele-svg';
import type { PiSessionLike } from '$lib/server/chat';
import { ZEROSHOT_PROFILES, type ZeroshotProfile } from '$lib/types';
import { keyForSlug } from '$lib/client/format';

// ——— Work-type process graphs + the docked process-editing chat (chief's archetype stack, ported) ———
// Every work type carries ONE versioned process graph: how that kind of work is walked. The
// operator talks about ONE graph in the docked chat, the session answers, and a change lands
// as a pending draft with a node-level diff. Nothing is applied until approveDraft inserts
// the next graph version and activates it. Runs read the graph they were pinned (or fall
// back to the type's active one) and carry it as the run input's process contract.
//
// Persistence: every turn re-opens the work type's RESUMABLE PI SESSION FILE (one fixed
// session id per type), so the LLM context lives in that file; work_type_chat is the dock's
// display list and audit trail. At most one live session per type exists, only while a turn
// is in flight. Tests inject a fake starter through the ChatStarter seam (and
// MONSTER_FAKE_CHAT does the same for smoke scripts) — no test ever touches the SDK.

type Row = Record<string, SQLOutputValue>;

const num = (v: SQLOutputValue | undefined): number => Number(v);
const str = (v: SQLOutputValue | undefined): string => String(v ?? '');

// ——— Contract + reply parsing ———

export const CHAT_EDIT_FENCE = 'monster-edit';

/** Longest a chat turn may take; on expiry the session is aborted. */
export const CHAT_TIMEOUT_MS = 5 * 60_000;

/** How many of the latest turns the dock loads. */
export const CHAT_HISTORY_LIMIT = 200;

/** The proposing message's text is what the new graph version's note carries, capped. */
const VERSION_NOTE_MAX = 400;

export type ChatErrorCode =
	| 'unknown-type'
	| 'no-version'
	| 'pending-draft'
	| 'busy'
	| 'chat-failed'
	| 'not-found'
	| 'not-pending'
	| 'stale-base'
	| 'invalid-spec';

/** A refusal the endpoint turns into { ok: false, code, error } — never a stack trace. */
export class ChatError extends Error {
	constructor(
		readonly code: ChatErrorCode,
		message: string
	) {
		super(message);
		this.name = 'ChatError';
	}
}

/** The graph-design contract every turn opens with. `spec` is the work type's CURRENT graph. */
export function buildChatContract(spec: GraphSpec): string {
	return [
		'You help the operator refine a process graph — the default process graph of one work type in monster.work.',
		`Current spec: ${JSON.stringify(spec)}`,
		'',
		'When the operator asks for a change, reply with a short human explanation, THEN a fenced code block whose opening line is',
		`\`\`\`${CHAT_EDIT_FENCE}`,
		'containing STRICT JSON and nothing else inside the fence:',
		'{"spec": <the FULL modified GraphSpec>, "summary": [{"node": "<key>", "change": "added|removed|changed|edge-changed", "detail": "<what changed>"}]}',
		'The `spec` must be the complete graph after the change, in the same shape as the current spec — never a partial patch.',
		'Keep node keys stable when possible. Never invent kinds outside worker|reviewer|script|approval|delivery.',
		'Graph rules the app enforces: the first node is the entry node; every node must be reachable from it and able to reach a delivery node;',
		'every cycle needs a `reject` edge (loops are bounded by bounds.maxRepairLoops); a delivery level other than leave-local requires an approval node.',
		'When the operator only asks a question or wants an explanation, answer in prose with NO monster-edit block.'
	].join('\n');
}

/** One turn's prompt: the contract (with the current spec), then the operator's words. */
export function buildChatPrompt(contract: string, userText: string): string {
	return `${contract}\n\n== OPERATOR ==\n${userText}`;
}

export interface ChatEdit {
	/** Untrusted until validateSpec has seen it. */
	spec: Record<string, unknown>;
	/** The model's own account of the change — informational only; the app diffs the specs itself. */
	summary?: unknown[];
}

export type ChatEditResult =
	| { kind: 'edit'; edit: ChatEdit; reply: string }
	| { kind: 'malformed'; raw: string; reply: string }
	| { kind: 'none'; reply: string };

const ChatEditSchema = z.object({
	spec: z.record(z.string(), z.unknown()),
	summary: z.array(z.unknown()).optional()
});

interface Fence {
	tag: string;
	body: string;
	start: number;
	end: number;
}

/** Every ``` fence: its tag (lower-cased), body and offsets in `text`. An unterminated fence takes the rest of the reply as its body (markdown semantics). */
function fences(text: string): Fence[] {
	const out: Fence[] = [];
	let i = 0;
	while ((i = text.indexOf('```', i)) !== -1) {
		const nl = text.indexOf('\n', i + 3);
		if (nl === -1) break; // a bare ``` on the last line is not a fence
		const tag = text.slice(i + 3, nl).trim().toLowerCase();
		const bodyStart = nl + 1;
		const close = text.indexOf('```', bodyStart);
		const end = close === -1 ? text.length : close;
		out.push({ tag, body: text.slice(bodyStart, end), start: i, end: Math.min(text.length, end + 3) });
		if (close === -1) break;
		i = close + 3;
	}
	return out;
}

function tryParse(s: string): unknown {
	try {
		return JSON.parse(s) as unknown;
	} catch {
		return undefined;
	}
}

function asEdit(v: unknown): ChatEdit | undefined {
	const parsed = ChatEditSchema.safeParse(v);
	return parsed.success ? parsed.data : undefined;
}

/** The first balanced `{…}` object in `text` that parses — strings and escapes respected. */
function firstJsonObject(text: string, from = 0): { value: unknown; start: number; end: number } | null {
	const start = text.indexOf('{', from);
	if (start === -1) return null;
	let depth = 0;
	let inStr = false;
	let esc = false;
	for (let i = start; i < text.length; i++) {
		const c = text[i];
		if (inStr) {
			if (esc) esc = false;
			else if (c === '\\') esc = true;
			else if (c === '"') inStr = false;
		} else if (c === '"') inStr = true;
		else if (c === '{') depth++;
		else if (c === '}') {
			depth--;
			if (depth === 0) {
				const value = tryParse(text.slice(start, i + 1));
				return value === undefined ? { value: undefined, start, end: i + 1 } : { value, start, end: i + 1 };
			}
		}
	}
	return null;
}

/** Every balanced top-level `{…}` object in `text`, in order (unparseable ones yield value undefined). */
function jsonObjects(text: string): Array<{ value: unknown; start: number; end: number }> {
	const out: Array<{ value: unknown; start: number; end: number }> = [];
	let at = 0;
	for (let obj = firstJsonObject(text, at); obj; obj = firstJsonObject(text, at)) {
		out.push(obj);
		at = obj.end;
	}
	return out;
}

/**
 * The edit a reply carries, read defensively. A fence tagged `monster-edit` wins; any other
 * fence whose body is `{ spec, summary? }` counts; a bare top-level object with a `spec`
 * key counts too (the model complied in substance). A `monster-edit` fence that is not such
 * an object is reported as `malformed` so the operator is told instead of silently ignored;
 * `reply` is always the prose with the edit's fence removed.
 */
export function extractChatEdit(text: string): ChatEditResult {
	const all = fences(text);
	const pick = (f: Fence): ChatEditResult | null => {
		const edit = asEdit(tryParse(f.body.trim()));
		if (!edit)
			return f.tag === CHAT_EDIT_FENCE
				? { kind: 'malformed', raw: f.body.trim().slice(0, 400), reply: stripSpans(text, [[f.start, f.end]]) }
				: null;
		return { kind: 'edit', edit, reply: stripSpans(text, [[f.start, f.end]]) };
	};
	const tagged = all.find((f) => f.tag === CHAT_EDIT_FENCE);
	if (tagged) {
		const r = pick(tagged);
		if (r) return r;
	}
	for (const f of all) {
		if (f === tagged) continue;
		const r = pick(f);
		if (r) return r;
	}
	if (all.length === 0) {
		// No fence at all: a bare object is accepted only when it clearly is an edit envelope
		// (the prose may echo the current spec, which has no `spec` key of its own).
		for (const obj of jsonObjects(text)) {
			const edit = asEdit(obj.value);
			if (edit) return { kind: 'edit', edit, reply: stripSpans(text, [[obj.start, obj.end]]) };
		}
	}
	return { kind: 'none', reply: text.trim() };
}

function stripSpans(text: string, spans: Array<[number, number]>): string {
	let out = '';
	let at = 0;
	for (const [s, e] of spans.sort((a, b) => a[0] - b[0])) {
		out += text.slice(at, s);
		at = e;
	}
	out += text.slice(at);
	return out.replace(/\n{3,}/g, '\n\n').trim();
}

// ——— Draft view ———

export interface DraftView {
	id: number;
	typeKey: string;
	baseVersionId: number;
	/** The version number the draft was proposed against — approving creates baseVersion + 1. */
	baseVersion: number;
	spec: GraphSpec;
	diff: SpecDiff[];
	createdAt: string;
}

function parseDiff(summary: string | null): SpecDiff[] | null {
	if (!summary) return null;
	try {
		const v = JSON.parse(summary) as unknown;
		return Array.isArray(v) ? (v as SpecDiff[]) : null;
	} catch {
		return null;
	}
}

interface DraftRow {
	id: number;
	typeKey: string;
	baseVersionId: number;
	spec: string;
	summary: string | null;
	status: string;
	createdAt: string;
}

function draftRow(r: Row): DraftRow {
	return {
		id: num(r.id),
		typeKey: str(r.typeKey),
		baseVersionId: num(r.baseVersionId),
		spec: str(r.spec),
		summary: r.summary === null || r.summary === undefined ? null : String(r.summary),
		status: str(r.status),
		createdAt: str(r.createdAt)
	};
}

/** The draft with its spec parsed and its node-level diff: the stored summary, recomputed against the base version when that is unusable. */
export function toDraftView(draft: DraftRow, database: DatabaseSync): DraftView {
	const spec = specFromJson(draft.spec);
	const base = database.prepare('SELECT * FROM graph_versions WHERE id = ?').get(draft.baseVersionId) as Row | undefined;
	const diff = parseDiff(draft.summary) ?? (base ? diffSpecs(specFromJson(str(base.spec)), spec) : []);
	return {
		id: draft.id,
		typeKey: draft.typeKey,
		baseVersionId: draft.baseVersionId,
		baseVersion: base ? num(base.version) : 0,
		spec,
		diff,
		createdAt: draft.createdAt
	};
}

// ——— Graph reads + renders (the /work-types pages' data) ———

export interface GraphVersionBrief {
	id: number;
	version: number;
	note: string | null;
	createdAt: string;
}

export interface WorkTypeGraphFacts {
	/** The active graph's version number; null only before seeding ran. */
	currentVersion: number | null;
	/** How many versions the type's graph has. */
	versionCount: number;
	/** The pending draft's id, when the chat proposed one. */
	pendingDraftId: number | null;
}

function graphRow(typeKey: string, database: DatabaseSync): Row | undefined {
	return database.prepare('SELECT * FROM work_type_graphs WHERE key = ?').get(typeKey) as Row | undefined;
}

/** The type's pending draft, if any — at most one exists per type (sendMessage enforces it). */
export function pendingDraft(typeKey: string, database: DatabaseSync): DraftView | null {
	const d = database
		.prepare("SELECT * FROM work_type_drafts WHERE typeKey = ? AND status = 'pending' ORDER BY id DESC LIMIT 1")
		.get(typeKey) as Row | undefined;
	return d ? toDraftView(draftRow(d), database) : null;
}

/** One work type's graph facts for the cards list. */
export function getWorkTypeGraphFacts(typeKey: string, database: DatabaseSync = db()): WorkTypeGraphFacts {
	const g = graphRow(typeKey, database);
	if (!g) return { currentVersion: null, versionCount: 0, pendingDraftId: null };
	const currentVersion =
		g.currentVersionId === null || g.currentVersionId === undefined
			? (database.prepare('SELECT MAX(version) AS v FROM graph_versions WHERE typeKey = ?').get(typeKey) as Row | undefined)?.v
			: (database.prepare('SELECT version AS v FROM graph_versions WHERE id = ?').get(num(g.currentVersionId)) as Row | undefined)?.v;
	const versionCount = (database.prepare('SELECT COUNT(*) AS n FROM graph_versions WHERE typeKey = ?').get(typeKey) as Row | undefined)?.n;
	const pending = database
		.prepare("SELECT id FROM work_type_drafts WHERE typeKey = ? AND status = 'pending' ORDER BY id DESC LIMIT 1")
		.get(typeKey) as Row | undefined;
	return {
		currentVersion: currentVersion === undefined || currentVersion === null ? null : num(currentVersion),
		versionCount: versionCount === undefined ? 0 : num(versionCount),
		pendingDraftId: pending ? num(pending.id) : null
	};
}

export interface WorkTypeGraphDetail {
	key: ZeroshotProfile;
	current: GraphVersionBrief | null;
	versions: GraphVersionBrief[];
	selected: (GraphVersionBrief & { isCurrent: boolean }) | null;
	currentSvg: string | null;
	selectedSvg: string | null;
	/** validateSpec's verdict on the SELECTED spec — non-empty only for a corrupt row. */
	errors: string[];
	selectedNodes: Array<{ key: string; kind: string; title: string }>;
	draft: { id: number; baseVersion: number; createdAt: string; diff: SpecDiff[] } | null;
	draftSvg: string | null;
	draftNodes: Array<{ key: string; kind: string; title: string }>;
	/** The process chat's display list (server truth — the dock replaces its local list with it). */
	messages: GraphChatMessage[];
}

interface StoredVersion {
	id: number;
	version: number;
	spec: string;
	note: string | null;
	createdAt: string;
}

function storedVersions(typeKey: string, database: DatabaseSync): StoredVersion[] {
	return (database.prepare('SELECT * FROM graph_versions WHERE typeKey = ? ORDER BY version').all(typeKey) as Row[]).map((r) => ({
		id: num(r.id),
		version: num(r.version),
		spec: str(r.spec),
		note: r.note === null || r.note === undefined ? null : String(r.note),
		createdAt: str(r.createdAt)
	}));
}

/** Render a stored spec with pele, all nodes idle. A broken spec or render becomes the placeholder — the page never blanks. */
export function renderWorkTypeDiagram(specJson: string): { diagram: Diagram; spec: GraphSpec | null; errors: string[] } {
	let spec: GraphSpec;
	try {
		spec = specFromJson(specJson);
	} catch (e) {
		return {
			spec: null,
			errors: [e instanceof Error ? e.message : String(e)],
			diagram: placeholderDiagram('the stored graph could not be parsed', e)
		};
	}
	const check = validateSpec(spec);
	try {
		return { spec, errors: check.errors, diagram: renderDiagram(spec) };
	} catch (e) {
		return { spec, errors: check.errors, diagram: placeholderDiagram('the process graph did not render', e) };
	}
}

const brief = (v: StoredVersion): GraphVersionBrief => ({ id: v.id, version: v.version, note: v.note, createdAt: v.createdAt });
const nodesOf = (spec: GraphSpec | null): Array<{ key: string; kind: string; title: string }> =>
	spec ? spec.nodes.map(({ key, kind, title }) => ({ key, kind, title })) : [];

/**
 * Everything one work type's page needs, rendered server-side: the active graph (pele SVG),
 * any past version via `?v=N`, the pending draft with its diff + render, and the graph facts.
 */
export function getWorkTypeGraphDetail(slug: string, vParam: string | null, database: DatabaseSync = db()): WorkTypeGraphDetail | null {
	const key = keyForSlug(slug) as ZeroshotProfile | null;
	if (!key) return null;
	const g = graphRow(key, database);
	if (!g) return null;
	const versions = storedVersions(key, database);
	const current = g.currentVersionId === null || g.currentVersionId === undefined ? null : (versions.find((x) => x.id === num(g.currentVersionId)) ?? null);
	const requested = Number.parseInt(vParam ?? '', 10);
	const selectedStored = Number.isFinite(requested) && requested > 0 ? (versions.find((x) => x.version === requested) ?? null) : null;
	const selectedVersion = selectedStored ?? current;

	const currentRender = current ? renderWorkTypeDiagram(current.spec) : null;
	const selectedRender = selectedVersion ? (selectedVersion.id === current?.id ? currentRender : renderWorkTypeDiagram(selectedVersion.spec)) : null;
	const pending = pendingDraft(key, database);
	const draftRender = pending ? renderWorkTypeDiagram(specToJson(pending.spec)) : null;

	return {
		key,
		current: current ? brief(current) : null,
		versions: versions.map(brief),
		selected: selectedVersion
			? { ...brief(selectedVersion), isCurrent: selectedVersion.id === current?.id }
			: null,
		currentSvg: currentRender?.diagram.svg ?? null,
		selectedSvg: selectedRender?.diagram.svg ?? null,
		errors: selectedRender?.errors ?? [],
		selectedNodes: nodesOf(selectedRender?.spec ?? null),
		draft: pending
			? { id: pending.id, baseVersion: pending.baseVersion, createdAt: pending.createdAt, diff: pending.diff }
			: null,
		draftSvg: draftRender?.diagram.svg ?? null,
		draftNodes: nodesOf(draftRender?.spec ?? null),
		messages: listChatMessages(key, database)
	};
}

// ——— the dock's display list ———

/** The dock's message list in conversation order, the latest `limit` turns. */
export function listChatMessages(typeKey: string, database: DatabaseSync = db(), limit = CHAT_HISTORY_LIMIT): GraphChatMessage[] {
	return (
		database
			.prepare('SELECT * FROM (SELECT * FROM work_type_chat WHERE typeKey = ? ORDER BY id DESC LIMIT ?) ORDER BY id ASC')
			.all(typeKey, limit) as Row[]
	).map(toMessage);
}

// ——— Execution bridge: the graph a run reads ———

export interface RunGraph {
	version: number;
	spec: GraphSpec;
}

/**
 * The graph a run walks: the item's pinned version when it has one, else the type's ACTIVE
 * version (chief's rule — new work follows the active graph). Null when the type has no
 * graph at all (pre-seed rows): the run then carries no process contract.
 */
export function graphForRun(profile: ZeroshotProfile | null, pinnedVersionId: number | null, database: DatabaseSync = db()): RunGraph | null {
	const key = profile ?? 'default';
	const row = pinnedVersionId
		? (database.prepare('SELECT * FROM graph_versions WHERE id = ?').get(pinnedVersionId) as Row | undefined)
		: undefined;
	if (row) {
		const spec = safeSpec(str(row.spec));
		return spec ? { version: num(row.version), spec } : null;
	}
	const g = graphRow(key, database);
	if (!g || g.currentVersionId === null || g.currentVersionId === undefined) return null;
	const v = database.prepare('SELECT * FROM graph_versions WHERE id = ?').get(num(g.currentVersionId)) as Row | undefined;
	if (!v) return null;
	const spec = safeSpec(str(v.spec));
	return spec ? { version: num(v.version), spec } : null;
}

function safeSpec(json: string): GraphSpec | null {
	try {
		return GraphSpecSchema.parse(JSON.parse(json));
	} catch {
		return null; // a corrupt row must never fail a run — it runs without the contract
	}
}

/** The markdown process contract a run's spec.md carries, compiled from the graph. */
export function graphProcessContract(spec: GraphSpec): string {
	const lines: string[] = ['## Process contract', '', `The delivery level for this work is \`${spec.delivery}\`. Repair loops are bounded at ${spec.bounds.maxRepairLoops}. Walk these steps in order; reviewers finish with a one-line verdict 'PASS' or 'REJECT' followed by concrete reasons:`, ''];
	for (const n of spec.nodes) {
		const role: Record<string, string> = {
			worker: 'do this work',
			reviewer: 'review (return PASS or REJECT)',
			script: 'run as a deterministic step',
			approval: 'the person decides — wait for their explicit yes',
			delivery: 'finalize and deliver'
		};
		lines.push(`### ${n.title} — ${n.kind} (${role[n.kind] ?? n.kind})`, '');
		if (n.instructions) lines.push(n.instructions.trim(), '');
	}
	return lines.join('\n');
}

// ——— Session starter (the seam tests and the smoke script inject a fake through) ———

export interface ChatTurnResult {
	text: string;
	aborted: boolean;
}

export interface ChatSessionHandle {
	prompt(text: string, images?: Array<{ type: 'image'; data: string; mimeType: string }>): Promise<ChatTurnResult>;
	/** Disposes exactly the session this handle opened. */
	kill(): void;
}

export interface ChatStart {
	typeKey: string;
}

export type ChatStarter = (start: ChatStart) => Promise<ChatSessionHandle>;

/** One turn over a structural pi session: prompt, wait, read THIS turn's own assistant text. */
export async function promptForText(
	session: PiSessionLike,
	text: string,
	timeoutMs: number = CHAT_TIMEOUT_MS,
	images?: Array<{ type: 'image'; data: string; mimeType: string }>
): Promise<ChatTurnResult> {
	const before = session.messages.length;
	let aborted = false;
	const off = session.subscribe((event) => {
		if (event.type === 'agent_settled' && event.aborted) aborted = true;
	});
	try {
		let timer: ReturnType<typeof setTimeout> | undefined;
		const timeout = new Promise<never>((_, reject) => {
			timer = setTimeout(() => {
				void session.abort();
				reject(new Error(`the chat took longer than ${Math.round(timeoutMs / 60_000)} minutes and was stopped`));
			}, timeoutMs);
		});
		try {
			// expandPromptTemplates: false — chat text is the operator's literal words.
			await Promise.race([
				session.prompt(text, { expandPromptTemplates: false, ...(images && images.length > 0 ? { images } : {}) }),
				timeout
			]);
		} finally {
			if (timer) clearTimeout(timer);
		}
	} finally {
		off();
	}
	const fresh = session.messages.slice(before).filter((m) => m.role === 'assistant');
	const last = fresh[fresh.length - 1];
	const textOut =
		typeof last?.content === 'string'
			? last.content
			: Array.isArray(last?.content)
				? last.content
						.filter((b): b is { type: 'text'; text: string } => !!b && typeof b === 'object' && (b as { type?: string }).type === 'text' && typeof (b as { text?: unknown }).text === 'string')
						.map((b) => b.text)
						.join('')
				: '';
	return { text: textOut, aborted: aborted || !!last?.errorMessage };
}

/** The real session: one fixed session id per work type, re-opened (resumed) every turn. */
export const piChatStarter: ChatStarter = async ({ typeKey }) => {
	// Lazy import: unit tests inject a fake starter and never load the SDK.
	const { createWorkTypeChatSession } = await import('$lib/server/pi');
	const session = await createWorkTypeChatSession(typeKey);
	return {
		prompt: (text, images) => promptForText(session, text, CHAT_TIMEOUT_MS, images),
		kill: () => session.dispose()
	};
};

/**
 * A starter whose session answers from a script and records what it was asked — unit tests
 * inject one per case; the smoke script reaches the same seam through MONSTER_FAKE_CHAT.
 */
export function createFakeChatStarter(script: (prompt: string, start: ChatStart) => string | Error | Promise<string | Error>): ChatStarter & { prompts: string[]; killed: number } {
	const starter: ChatStarter & { prompts: string[]; killed: number } = Object.assign(
		async (start: ChatStart): Promise<ChatSessionHandle> => {
			return {
				async prompt(text: string): Promise<ChatTurnResult> {
					starter.prompts.push(text);
					const reply = await script(text, start);
					if (reply instanceof Error) throw reply;
					return { text: reply, aborted: false };
				},
				kill(): void {
					starter.killed++;
				}
			};
		},
		{ prompts: [], killed: 0 }
	);
	return starter;
}

/**
 * The smoke script's canned pi: reads the current spec out of the prompt and answers with
 * a real edit — a security reviewer wired after the first worker, into the approval gate
 * when there is one. `invalid` proposes a kind the app does not know; `plain` is prose only.
 */
export function fakeChatReply(prompt: string, mode: 'add-reviewer' | 'invalid' | 'plain' = 'add-reviewer'): string {
	if (mode === 'plain') return 'The graph already reviews acceptance and code quality in parallel, so nothing needs to change.';
	const at = prompt.indexOf('Current spec: ');
	const spec = at === -1 ? null : firstJsonObject(prompt, at + 'Current spec: '.length);
	if (!spec || typeof spec.value !== 'object' || spec.value === null) return 'I could not read the current spec, so I changed nothing.';
	const cur = spec.value as GraphSpec;
	if (mode === 'invalid') {
		const bad = { ...cur, nodes: [...cur.nodes, { key: 'wizard', kind: 'wizard', title: 'Wizard' }] };
		return ['Sure — adding a wizard node.', '', `\`\`\`${CHAT_EDIT_FENCE}`, JSON.stringify({ spec: bad, summary: [] }), '\`\`\`'].join('\n');
	}
	const worker = cur.nodes.find((n) => n.kind === 'worker') ?? cur.nodes[0];
	const gate = cur.nodes.find((n) => n.kind === 'approval') ?? cur.nodes.find((n) => n.kind === 'delivery');
	const review = {
		key: 'security-review',
		kind: 'reviewer' as const,
		title: 'Security review',
		instructions: 'Check the change for injection, authorization and secret-handling issues. Finish with VERDICT: pass or VERDICT: reject — <reason>.'
	};
	const next: GraphSpec = {
		...cur,
		nodes: [...cur.nodes, review],
		edges: [
			...cur.edges,
			{ from: worker.key, to: review.key },
			...(gate ? [{ from: review.key, to: gate.key, on: 'pass' as const }] : []),
			{ from: review.key, to: worker.key, on: 'reject' as const }
		]
	};
	return [
		"I'll add a security review after the build step: it reviews every change for injection, authorization and secret handling, sends a pass on to the approval gate, and loops a reject back to the worker.",
		'',
		'```monster-edit',
		JSON.stringify({
			spec: next,
			summary: [
				{ node: review.key, change: 'added', detail: 'reviewer "Security review"' },
				{ node: worker.key, change: 'edge-changed', detail: '+ → security-review' }
			]
		}),
		'```'
	].join('\n');
}

// ——— The chat ———

export interface GraphChatMessage {
	id: number;
	typeKey: string;
	role: 'user' | 'assistant' | 'system';
	text: string;
	draftId: number | null;
	createdAt: string;
}

function toMessage(r: Row): GraphChatMessage {
	return {
		id: num(r.id),
		typeKey: str(r.typeKey),
		role: str(r.role) as GraphChatMessage['role'],
		text: str(r.text),
		draftId: r.draftId === null || r.draftId === undefined ? null : num(r.draftId),
		createdAt: str(r.createdAt)
	};
}

export interface ChatTurn {
	/** The session's prose (any monster-edit fence removed). */
	reply: string;
	/** The pending draft this turn proposed, when it did. */
	draft: DraftView | null;
	/** Why a proposed edit was not turned into a draft (validation errors, or a malformed fence). Empty on success. */
	errors: string[];
	/** A non-error reason no draft was created ("the proposed graph is identical to the current one"). */
	note: string | null;
}

export interface WorkTypeChatOptions {
	database?: DatabaseSync;
	/** Injected for tests; defaults to the in-process pi session. */
	starter?: ChatStarter;
}

export class WorkTypeChat {
	private readonly starter: ChatStarter;
	/** Live sessions by type key — only while a turn is in flight (null between reserving the slot and the session's start). */
	private readonly live = new Map<string, ChatSessionHandle | null>();

	constructor(private readonly opts: WorkTypeChatOptions = {}) {
		this.starter = opts.starter ?? piChatStarter;
	}

	private database(): DatabaseSync {
		return this.opts.database ?? db();
	}

	/** The work type's pending draft, if any. At most one exists per type (sendMessage enforces it). */
	pendingDraft(typeKey: string, database: DatabaseSync = this.database()): DraftView | null {
		return pendingDraft(typeKey, database);
	}

	/** The dock's message list in conversation order, the latest `limit` turns. */
	listMessages(typeKey: string, database: DatabaseSync = this.database(), limit = CHAT_HISTORY_LIMIT): GraphChatMessage[] {
		return (
			database
				.prepare('SELECT * FROM (SELECT * FROM work_type_chat WHERE typeKey = ? ORDER BY id DESC LIMIT ?) ORDER BY id ASC')
				.all(typeKey, limit) as Row[]
		).map(toMessage);
	}

	appendMessage(typeKey: string, role: GraphChatMessage['role'], text: string, draftId: number | null = null, database: DatabaseSync = this.database()): GraphChatMessage {
		const now = new Date().toISOString();
		const r = database.prepare('INSERT INTO work_type_chat (typeKey, role, text, draftId, createdAt) VALUES (?, ?, ?, ?, ?)').run(typeKey, role, text, draftId, now);
		return toMessage(database.prepare('SELECT * FROM work_type_chat WHERE id = ?').get(Number(r.lastInsertRowid)) as Row);
	}

	/**
	 * One turn. Refuses while a draft is pending (approve or discard it first) and while the
	 * same type's session is still answering; stores the operator's words, the session's
	 * prose, and — when the reply proposes a change — the app's verdict on it. A valid edit
	 * becomes a pending draft; an invalid one is surfaced in the chat with its errors and no
	 * draft is written.
	 */
	async sendMessage(
		typeKey: string,
		userText: string,
		images?: Array<{ type: 'image'; data: string; mimeType: string }>
	): Promise<ChatTurn> {
		const text = userText.trim();
		if (!text) throw new ChatError('chat-failed', 'the message is empty');
		if (!(ZEROSHOT_PROFILES as readonly string[]).includes(typeKey)) {
			throw new ChatError('unknown-type', `unknown work type '${typeKey}'`);
		}
		const key = typeKey as ZeroshotProfile;
		const database = this.database();
		if (this.live.has(key)) throw new ChatError('busy', `the ${key} chat is still answering — wait for it to finish`);
		const pending = this.pendingDraft(key, database);
		if (pending) throw new ChatError('pending-draft', `draft #${pending.id} is waiting — approve or discard the pending draft first`);

		const g = graphRow(key, database);
		const current = g?.currentVersionId ? (database.prepare('SELECT * FROM graph_versions WHERE id = ?').get(num(g.currentVersionId)) as Row | undefined) : undefined;
		if (!current) throw new ChatError('no-version', `work type '${key}' has no active graph version to edit`);

		const base = specFromJson(str(current.spec));
		this.appendMessage(key, 'user', text, null, database);

		// The slot is reserved BEFORE the first await, so a second message to the same
		// type can never slip past the busy check while this one is still opening.
		this.live.set(key, null);
		let answer: string;
		try {
			const handle = await this.starter({ typeKey: key });
			this.live.set(key, handle);
			answer = (await handle.prompt(buildChatPrompt(buildChatContract(base), text), images)).text;
		} catch (e) {
			const reason = e instanceof Error ? e.message : String(e);
			this.appendMessage(key, 'system', `The chat session failed: ${reason}`, null, database);
			throw new ChatError('chat-failed', reason);
		} finally {
			this.live.delete(key);
		}

		const found = extractChatEdit(answer);
		if (found.kind === 'none') {
			this.appendMessage(key, 'assistant', found.reply || '(the session replied with an empty message)', null, database);
			return { reply: found.reply, draft: null, errors: [], note: null };
		}
		if (found.kind === 'malformed') {
			this.appendMessage(key, 'assistant', found.reply, null, database);
			const errors = ['the monster-edit block was not a JSON object of the shape { spec, summary }'];
			this.appendMessage(key, 'system', `The proposed edit was not applied — ${errors[0]}.`, null, database);
			return { reply: found.reply, draft: null, errors, note: null };
		}

		const check = validateSpec(found.edit.spec);
		if (!check.ok) {
			const list = check.errors.map((e) => `• ${e}`).join('\n');
			this.appendMessage(key, 'assistant', found.reply, null, database);
			this.appendMessage(key, 'system', `The proposed edit was not applied — the graph is invalid:\n${list}`, null, database);
			return { reply: found.reply, draft: null, errors: check.errors, note: null };
		}
		const next = GraphSpecSchema.parse(found.edit.spec); // validated a moment ago; this only normalises
		const diff = diffSpecs(base, next);
		if (diff.length === 0) {
			this.appendMessage(key, 'assistant', found.reply, null, database);
			this.appendMessage(key, 'system', 'The proposed graph is identical to the current one — no draft was created.', null, database);
			return { reply: found.reply, draft: null, errors: [], note: 'identical' };
		}

		const now = new Date().toISOString();
		const r = database
			.prepare("INSERT INTO work_type_drafts (typeKey, baseVersionId, spec, summary, status, createdAt, updatedAt) VALUES (?, ?, ?, ?, 'pending', ?, ?)")
			.run(key, num(current.id), specToJson(next), JSON.stringify(diff), now, now);
		const draft = draftRow(database.prepare('SELECT * FROM work_type_drafts WHERE id = ?').get(Number(r.lastInsertRowid)) as Row);
		const view = toDraftView(draft, database);
		this.appendMessage(key, 'assistant', found.reply || '(proposed an edit)', draft.id, database);
		return { reply: found.reply, draft: view, errors: [], note: null };
	}

	/**
	 * The operator's yes: the draft becomes the work type's next graph version (its note is
	 * the chat turn that proposed it), the type is bumped to it, and the draft is marked
	 * approved — one transaction. Queued items are untouched: they keep their pinned version.
	 */
	approveDraft(draftId: number, database: DatabaseSync = this.database()): GraphVersionBrief {
		const draftRaw = database.prepare('SELECT * FROM work_type_drafts WHERE id = ?').get(draftId) as Row | undefined;
		if (!draftRaw) throw new ChatError('not-found', `draft #${draftId} not found`);
		const draft = draftRow(draftRaw);
		if (draft.status !== 'pending') throw new ChatError('not-pending', `draft #${draftId} was already ${draft.status}`);
		const base = database.prepare('SELECT * FROM graph_versions WHERE id = ?').get(draft.baseVersionId) as Row | undefined;
		const g = graphRow(draft.typeKey, database);
		if (!base || !g || g.currentVersionId !== draft.baseVersionId) {
			const active = g?.currentVersionId
				? num((database.prepare('SELECT version FROM graph_versions WHERE id = ?').get(num(g.currentVersionId)) as Row | undefined)?.version)
				: undefined;
			throw new ChatError('stale-base', `draft #${draftId} was proposed against v${base ? num(base.version) : '?'} but v${active ?? '?'} is active — discard it and ask again`);
		}
		const spec = specFromJson(draft.spec);
		const check = validateSpec(spec);
		if (!check.ok) throw new ChatError('invalid-spec', `the draft's graph is invalid: ${check.errors.join('; ')}`);

		const proposing = database
			.prepare("SELECT text FROM work_type_chat WHERE draftId = ? AND role = 'assistant' ORDER BY id ASC LIMIT 1")
			.get(draftId) as Row | undefined;
		const diff = parseDiff(draft.summary) ?? [];
		const now = new Date().toISOString();
		database.exec('BEGIN');
		try {
			const maxV = (database.prepare('SELECT MAX(version) AS v FROM graph_versions WHERE typeKey = ?').get(draft.typeKey) as Row | undefined)?.v ?? 0;
			const version = num(maxV) + 1;
			const note = [
				`v${version} — approved from chat draft #${draft.id} (${diff.length} change${diff.length === 1 ? '' : 's'})`,
				...(proposing ? [truncate(str(proposing.text).trim(), VERSION_NOTE_MAX)] : [])
			].join('\n');
			const versionId = Number(
				database
					.prepare('INSERT INTO graph_versions (typeKey, version, spec, note, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?)')
					.run(draft.typeKey, version, specToJson(spec), note, now, now).lastInsertRowid
			);
			database.prepare('UPDATE work_type_graphs SET currentVersionId = ?, updatedAt = ? WHERE key = ?').run(versionId, now, draft.typeKey);
			database.prepare("UPDATE work_type_drafts SET status = 'approved', decidedAt = ?, updatedAt = ? WHERE id = ?").run(now, now, draft.id);
			database.exec('COMMIT');
			this.appendMessage(
				draft.typeKey,
				'system',
				`Draft #${draft.id} approved — graph v${version} is now active. New items walk v${version}; queued items keep the version they were pinned with.`,
				null,
				database
			);
			return { id: versionId, version, note, createdAt: now };
		} catch (e) {
			database.exec('ROLLBACK');
			throw e;
		}
	}

	/** The operator's no: the draft is marked rejected and the chat may propose again. */
	discardDraft(draftId: number, database: DatabaseSync = this.database()): DraftRow {
		const draftRaw = database.prepare('SELECT * FROM work_type_drafts WHERE id = ?').get(draftId) as Row | undefined;
		if (!draftRaw) throw new ChatError('not-found', `draft #${draftId} not found`);
		const draft = draftRow(draftRaw);
		if (draft.status !== 'pending') throw new ChatError('not-pending', `draft #${draftId} was already ${draft.status}`);
		const now = new Date().toISOString();
		database.prepare("UPDATE work_type_drafts SET status = 'rejected', decidedAt = ?, updatedAt = ? WHERE id = ?").run(now, now, draft.id);
		this.appendMessage(draft.typeKey, 'system', `Draft #${draft.id} discarded — the current graph is unchanged.`, null, database);
		return draft;
	}

	/** App shutdown: end every live chat session. In-flight turns reject with "killed". */
	stopAll(): void {
		for (const handle of this.live.values()) {
			if (!handle) continue;
			try {
				handle.kill();
			} catch {
				/* already gone */
			}
		}
		this.live.clear();
	}

	/** How many chat sessions are live right now (the settings page may show it). */
	liveCount(): number {
		return this.live.size;
	}
}

function truncate(text: string, max: number): string {
	return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

let _chat: WorkTypeChat | null = null;

/**
 * The app's one work-type chat. Test-only: MONSTER_FAKE_CHAT=<add-reviewer|invalid|plain>
 * swaps the pi session for a scripted one so the smoke script can walk the draft flow
 * without a model.
 */
export function getWorkTypeChat(): WorkTypeChat {
	if (_chat) return _chat;
	_chat = new WorkTypeChat(env.fakeChat ? { starter: createFakeChatStarter((prompt) => fakeChatReply(prompt, env.fakeChat ?? 'add-reviewer')) } : {});
	return _chat;
}

/** Forget the singleton (tests / shutdown). */
export function resetWorkTypeChat(): void {
	if (_chat) _chat.stopAll();
	_chat = null;
}
