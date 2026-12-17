import type { DatabaseSync, SQLOutputValue } from 'node:sqlite';
import type { AgentSessionEvent } from '@earendil-works/pi-coding-agent'; // types only — erased at runtime, so tests never load the SDK
import { z } from 'zod';
import { AttachmentsInput, expandAttachments, hasAttachments, promptWithAttachments, type ExpandedAttachments } from '$lib/server/attachments';
import { db } from '$lib/server/db';
import { getWorkItemByPublicId } from '$lib/server/workitems';
import { describeZodIssues } from '$lib/server/validation';
import {
	PI_NOT_AUTHENTICATED,
	type ChatEvent,
	type ChatMessage,
	type ChatRole,
	type RunSummary,
	type WorkItem
} from '$lib/types';

// ——— Work-item conversations over the in-process pi runtime (ADR-0020) ———
// Three parts, kept apart so each is testable without the SDK:
//   · persistence   — chat_messages rows, every function taking the database like workitems.ts
//   · the bridge    — runTurn: pi's push-style session events become a pull-style async generator
//                     (the Hydra pattern: subscribe BEFORE prompting, an EventQueue in between)
//   · the fan-out   — one turn per item, its events published to every open stream (the hub),
//                     the final reply persisted, then replayed as history on the next connect.
// pi.ts owns the real sessions; everything here talks to the structural PiSessionLike.

type Row = Record<string, SQLOutputValue>;

const num = (v: SQLOutputValue | undefined): number => Number(v);
const str = (v: SQLOutputValue | undefined): string => String(v ?? '');

// ——— persistence ———

/** How many past messages a connecting stream replays. */
export const CHAT_REPLAY_LIMIT = 100;
/** One user message at most this long — the spec contract's ceiling is 20 000, a chat line far less. */
export const CHAT_TEXT_MAX = 8000;

function toMessage(r: Row): ChatMessage {
	return {
		id: num(r.id),
		workItemId: num(r.workItemId),
		role: str(r.role) as ChatRole,
		content: str(r.content),
		createdAt: str(r.createdAt)
	};
}

export function appendChatMessage(
	workItemId: number,
	role: ChatRole,
	content: string,
	database: DatabaseSync = db()
): ChatMessage {
	const createdAt = new Date().toISOString();
	const r = database
		.prepare('INSERT INTO chat_messages (workItemId, role, content, createdAt) VALUES (?, ?, ?, ?)')
		.run(workItemId, role, content, createdAt);
	const row = database.prepare('SELECT * FROM chat_messages WHERE id = ?').get(Number(r.lastInsertRowid));
	if (!row) throw new Error(`chat message #${Number(r.lastInsertRowid)} vanished right after insert`);
	return toMessage(row);
}

/** The tail of a conversation, oldest first. */
export function listChatMessages(
	workItemId: number,
	database: DatabaseSync = db(),
	limit = CHAT_REPLAY_LIMIT
): ChatMessage[] {
	return database
		.prepare('SELECT * FROM chat_messages WHERE workItemId = ? ORDER BY id DESC LIMIT ?')
		.all(workItemId, limit)
		.map(toMessage)
		.reverse();
}

// ——— the request contract and the one error type the routes map onto HTTP ———

export const ChatMessageInput = z
	.object({ text: z.string().trim().min(1).max(CHAT_TEXT_MAX) })
	.extend(AttachmentsInput.shape);

/** The parsed send payload: words plus optional pasted/picked attachments. */
export type ChatMessagePayload = z.infer<typeof ChatMessageInput>;

export class ChatError extends Error {
	constructor(
		readonly status: number,
		message: string,
		readonly code: string | undefined = undefined
	) {
		super(message);
		this.name = 'ChatError';
	}
}

// ——— the bridge ———

/** What the bridge needs from a pi AgentSession — structural, so a test hands in a fake. */
export interface PiSessionLike {
	subscribe(listener: (event: AgentSessionEvent) => void): () => void;
	prompt(
		text: string,
		options?: {
			expandPromptTemplates?: boolean;
			images?: Array<{ type: 'image'; data: string; mimeType: string }>;
			/** pi's queueing instruction: when the session is somehow still streaming, 'followUp' queues the message instead of failing — pirun's last-resort net. */
			streamingBehavior?: 'steer' | 'followUp';
		}
	): Promise<void>;
	getLastAssistantText(): string | undefined;
	/** pi's message shape, as far as the bridge reads it: an assistant reply is text blocks plus an optional error. */
	readonly messages: ReadonlyArray<{ role: string; errorMessage?: string; content?: unknown }>;
	abort(): Promise<void>;
	dispose(): void;
	/** The session file when the implementation knows it (pi materializes it on the first message). */
	readonly sessionFile?: string;
}

/** Minimal async queue bridging pi session events into an async generator. */
export class EventQueue<T> {
	private items: T[] = [];
	private resolvers: Array<() => void> = [];
	private closed = false;

	push(item: T): void {
		if (this.closed) return;
		this.items.push(item);
		const resolve = this.resolvers.shift();
		if (resolve) resolve();
	}

	async next(): Promise<T | null> {
		if (this.items.length > 0) return this.items.shift() as T;
		if (this.closed) return null;
		await new Promise<void>((resolve) => this.resolvers.push(resolve));
		return this.items.length > 0 ? (this.items.shift() as T) : null;
	}

	/** Everything buffered so far, in order, without waiting. */
	drain(): T[] {
		return this.items.splice(0);
	}

	close(): void {
		this.closed = true;
		for (const resolve of this.resolvers.splice(0)) resolve();
	}
}

/** What a turn streams while it runs (how it ended is the generator's return value). */
export type TurnEvent = Extract<ChatEvent, { type: 'delta' | 'status' | 'tool' }>;

export interface TurnResult {
	/** The reply's full text (partial when aborted, empty when the provider failed). */
	text: string;
	/** Why the turn produced no (trustworthy) reply: a thrown error, or pi's recorded errorMessage. */
	error: string | null;
	aborted: boolean;
}

/**
 * Run one user message through a pi session and stream what happens.
 *
 * Subscribe BEFORE prompting (pi's documented contract — a subscriber attached later misses the
 * first deltas). The prompt promise is drained alongside the queue: when it settles the queue
 * closes and the loop ends, so `agent_settled` (run truly over) always precedes the return.
 *
 * expandPromptTemplates stays false by default (chat text is the person's literal words); direct
 * mode opts in so pi's native prompt templates answer to /name before the model sees the text.
 */
export async function* runTurn(
	session: PiSessionLike,
	text: string,
	opts: { expandPromptTemplates?: boolean; images?: Array<{ type: 'image'; data: string; mimeType: string }> } = {}
): AsyncGenerator<TurnEvent, TurnResult> {
	const queue = new EventQueue<TurnEvent>();
	let aborted = false;
	let failure: string | undefined;
	let streamed = '';

	const unsubscribe = session.subscribe((event) => {
		if (event.type === 'message_update' && event.assistantMessageEvent.type === 'text_delta') {
			const { delta } = event.assistantMessageEvent;
			queue.push({ type: 'delta', text: delta });
			streamed += delta;
		} else if (event.type === 'auto_retry_start') {
			queue.push({ type: 'status', text: `Retrying (${event.attempt}/${event.maxAttempts})…` });
		} else if (event.type === 'tool_execution_start') {
			queue.push({ type: 'tool', phase: 'start', toolCallId: event.toolCallId, toolName: event.toolName, ok: true, args: event.args as Record<string, unknown> | undefined });
		} else if (event.type === 'tool_execution_end') {
			queue.push({
				type: 'tool',
				phase: 'end',
				toolCallId: event.toolCallId,
				toolName: event.toolName,
				ok: !event.isError,
				detail: toolResultText(event.result)
			});
		} else if (event.type === 'agent_settled') {
			aborted = event.aborted;
		}
	});

	try {
		const assistantBefore = session.messages.length;
		// expandPromptTemplates: false — chat text is the person's literal words; a line starting
		// with "/" must not be swallowed as a slash command or expanded as a prompt template.
		// Direct mode overrides this (direct-commands.ts has first claim on /commands).
		const settled = session
			.prompt(text, {
				expandPromptTemplates: opts.expandPromptTemplates === true,
				...(opts.images && opts.images.length > 0 ? { images: opts.images } : {})
			})
			.then(
			() => undefined,
			(e: unknown) => (e instanceof Error ? e.message : String(e))
		);
		void settled.then((reason) => {
			failure = reason;
			queue.close();
		});

		while (true) {
			const event = await queue.next();
			if (!event) break;
			yield event;
		}

		// Only THIS turn's own assistant message counts. getLastAssistantText() would not do: it
		// skips a failed or aborted reply and hands back the previous good one (pi #12119), which
		// then got persisted a second time (found live against the real SDK).
		const fresh = session.messages.slice(assistantBefore).filter((m) => m.role === 'assistant');
		const last = fresh[fresh.length - 1];
		// Gotcha #6: a provider failure does not throw — pi records it on the assistant message.
		// Read it back, or the UI shows an empty reply with no reason.
		return { text: textOf(last) || streamed, error: failure ?? last?.errorMessage ?? null, aborted };
	} finally {
		unsubscribe();
	}
}

/** The text blocks of one message, joined — an empty string when it has none (a failed reply). */
function textOf(message: { content?: unknown } | undefined): string {
	if (typeof message?.content === 'string') return message.content;
	if (!Array.isArray(message?.content)) return '';
	return message.content
		.filter(
			(b): b is { type: 'text'; text: string } =>
				!!b && typeof b === 'object' && b.type === 'text' && typeof b.text === 'string'
		)
		.map((b) => b.text)
		.join('');
}

/** The first text block of a tool result's `content`, for the home chat's action chip. Never throws. */
function toolResultText(result: unknown): string | undefined {
	if (typeof result !== 'object' || result === null) return undefined;
	const content = (result as { content?: unknown }).content;
	const text = textOf({ content });
	return text || undefined;
}

// ——— the fan-out ———

type Listener = (event: ChatEvent) => void;

/** Open streams per work item. A turn publishes here; every connected stream gets every frame. */
const listeners = new Map<string, Set<Listener>>();

export function subscribeToItem(publicId: string, listener: Listener): () => void {
	let set = listeners.get(publicId);
	if (!set) {
		set = new Set();
		listeners.set(publicId, set);
	}
	set.add(listener);
	return () => {
		set?.delete(listener);
		if (set?.size === 0) listeners.delete(publicId);
	};
}

export function publish(publicId: string, event: ChatEvent): void {
	for (const listener of listeners.get(publicId) ?? []) listener(event);
}

export function streamCount(publicId: string): number {
	return listeners.get(publicId)?.size ?? 0;
}

/** Items with a turn in flight. One at a time: pi rejects a second prompt on a busy session. */
const running = new Set<string>();

export function isTurnRunning(publicId: string): boolean {
	return running.has(publicId);
}

export interface ChatDeps {
	/** Injected for tests; defaults to the app's database. */
	database?: DatabaseSync;
	/** The item's pi session, created or reused; throws ChatError when pi has no credentials. */
	getSession: (item: WorkItem) => Promise<PiSessionLike>;
	/** Marks the session idle again — the runtime disposes idle sessions. */
	releaseSession: (publicId: string) => void;
	/** False when pi has no credentials — checked before anything is persisted. */
	isReady: () => Promise<boolean>;
	notAuthenticatedMessage: string;
}

export type SendOutcome =
	{ ok: true; message: ChatMessage } | { ok: false; status: number; error: string; code?: string };

/**
 * Accept one user message: validate, check pi can answer, persist, publish, and hand the turn to
 * the background — the reply streams to every open stream of the item, not to this request.
 * Returns as soon as the message is stored (202); the stream carries what happens next.
 */
export async function sendChatMessage(publicId: string, body: unknown, deps: ChatDeps): Promise<SendOutcome> {
	const parsed = ChatMessageInput.safeParse(body);
	if (!parsed.success) return { ok: false, status: 400, error: describeZodIssues(parsed.error.issues) };
	const database = deps.database ?? db();
	const item = getWorkItemByPublicId(publicId, database);
	if (!item) return { ok: false, status: 404, error: 'work item not found' };
	if (running.has(item.publicId)) {
		return { ok: false, status: 409, error: 'the manager is still answering — wait for it or stop it' };
	}
	running.add(item.publicId);
	let handedOff = false;
	try {
		if (!(await deps.isReady())) {
			return { ok: false, status: 503, error: deps.notAuthenticatedMessage, code: PI_NOT_AUTHENTICATED };
		}
		const expanded = expandAttachments(parsed.data, item.targetProject ?? undefined);
		const message = appendChatMessage(item.id, 'user', parsed.data.text + (expanded.display ?? ''), database);
		publish(item.publicId, { type: 'user', message });
		handedOff = true;
		void runItemTurn(item, promptWithAttachments(parsed.data.text, expanded), expanded, deps, database);
		return { ok: true, message };
	} catch (e) {
		return { ok: false, status: 500, error: e instanceof Error ? e.message : String(e) };
	} finally {
		if (!handedOff) running.delete(item.publicId);
	}
}

/** One turn, detached from every request: stream, persist the reply, tell the streams it is over. */
async function runItemTurn(
	item: WorkItem,
	text: string,
	expanded: ExpandedAttachments,
	deps: ChatDeps,
	database: DatabaseSync
): Promise<void> {
	const emit = (event: ChatEvent) => publish(item.publicId, event);
	try {
		let session: PiSessionLike;
		try {
			session = await deps.getSession(item);
		} catch (e) {
			emit({ type: 'error', message: e instanceof Error ? e.message : String(e), code: chatErrorCode(e) });
			emit({ type: 'done', aborted: false });
			return;
		}
		// A stream that connects mid-turn, or the sender whose POST returned, sees the turn start.
		emit({ type: 'status', text: 'thinking…' });
		const turn = runTurn(session, text, { images: expanded.images });
		let next = await turn.next();
		while (!next.done) {
			emit(next.value);
			next = await turn.next();
		}
		const result = next.value;
		// One assistant record per turn, whatever happened: a failed turn keeps its reason in the
		// flow (and so in the transcript), instead of an empty reply plus a separate error banner.
		if (result.text || result.error) {
			const content = result.error
				? result.text
					? `${result.text}\n\n⚠ ${result.error}`
					: `⚠ ${result.error}`
				: result.text;
			const message = appendChatMessage(item.id, 'assistant', content, database);
			emit({ type: 'assistant', message });
		}
		emit({ type: 'done', aborted: result.aborted });
	} catch (e) {
		emit({ type: 'error', message: e instanceof Error ? e.message : String(e) });
		emit({ type: 'done', aborted: false });
	} finally {
		running.delete(item.publicId);
		deps.releaseSession(item.publicId);
	}
}

function chatErrorCode(e: unknown): string | undefined {
	return e instanceof ChatError ? e.code : undefined;
}

// ——— replay + live, and the SSE wire ———

export interface StreamDeps {
	database?: DatabaseSync;
	/** False when pi has no credentials: the stream says so in one frame and closes. */
	isReady: () => Promise<boolean>;
	notAuthenticatedMessage: string;
}

/**
 * The item's latest failed run, as the ledger holds it — read fresh at connect time, because the
 * outcome moment must survive a reload (the chat panel is where a person iterates on a failure,
 * and a card that only lives in the session that saw the settle is no evidence at all). Null when
 * the latest run is not a failure — a passed run's card is the live moment it settled, never replayed.
 */
function latestFailedRun(publicId: string, database: DatabaseSync): RunSummary | null {
	const run = getWorkItemByPublicId(publicId, database)?.latestRun ?? null;
	return run?.status === 'failed' ? run : null;
}

/**
 * Everything a connecting stream should see, in order: the stored tail of the conversation
 * (`history`), the latest failed run's outcome card (the evidence a fresh open must still show),
 * `ready`, then the live frames. Subscribes BEFORE reading the history so a message persisted in
 * between is never missed; frames the history already contains are dropped.
 */
export async function* chatEvents(item: WorkItem, deps: StreamDeps, signal?: AbortSignal): AsyncGenerator<ChatEvent> {
	const database = deps.database ?? db();
	const queue = new EventQueue<ChatEvent>();
	const unsubscribe = subscribeToItem(item.publicId, (event) => queue.push(event));
	// A cancelled reader must not wait for the next frame to let go of its subscription.
	const onAbort = () => queue.close();
	signal?.addEventListener('abort', onAbort, { once: true });
	try {
		const messages = listChatMessages(item.id, database);
		yield { type: 'history', messages };

		// The latest failed run, replayed on every connect: the client keeps one card per run id, so
		// a reconnect never duplicates it and a gated card (acted on) never comes back.
		const failedRun = latestFailedRun(item.publicId, database);
		if (failedRun) yield { type: 'run', run: failedRun };

		const seen = new Set(messages.map((m) => m.id));
		const buffered = queue.drain().filter((event) => {
			const id = event.type === 'user' || event.type === 'assistant' ? event.message.id : null;
			return id === null || !seen.has(id);
		});

		// EventSource cannot read a non-200 status, so an unauthenticated server answers 200 with
		// one readable error frame and closes; the client closes instead of reconnecting.
		if (!(await deps.isReady())) {
			yield { type: 'error', message: deps.notAuthenticatedMessage, code: PI_NOT_AUTHENTICATED };
			return;
		}
		yield { type: 'ready' };
		for (const event of buffered) yield event;
		while (true) {
			const event = await queue.next();
			if (!event) break;
			yield event;
		}
	} finally {
		signal?.removeEventListener('abort', onAbort);
		unsubscribe();
	}
}

/** SSE comment frames every 15 s: ignored by event parsers, visible to proxy idle timers (gotcha #7). */
export const SSE_KEEPALIVE_MS = 15_000;
const KEEPALIVE_FRAME = ': keepalive\n\n';

/** One `data:` frame per event; the type rides inside the JSON, so one onmessage handler suffices. */
export function sseFrame(event: ChatEvent): string {
	return `data: ${JSON.stringify(event)}\n\n`;
}

export const SSE_HEADERS: Readonly<Record<string, string>> = {
	'content-type': 'text/event-stream; charset=utf-8',
	'cache-control': 'no-cache, no-transform',
	connection: 'keep-alive',
	'x-accel-buffering': 'no'
};

/** A streaming response over the events, with keepalives while nothing is said.
 *
 * `abort` is the controller of the signal the events generator listens to: cancelling the reader
 * aborts it, so a generator parked on an empty queue lets go of its subscription at once instead
 * of at the next frame (an async generator's return() waits for its current await to settle).
 */
export function sseResponse(
	events: AsyncGenerator<ChatEvent>,
	opts: { keepaliveMs?: number; abort: AbortController }
): Response {
	const encoder = new TextEncoder();
	let keepalive: ReturnType<typeof setInterval> | undefined;
	const stream = new ReadableStream<Uint8Array>({
		async start(controller) {
			keepalive = setInterval(() => {
				try {
					controller.enqueue(encoder.encode(KEEPALIVE_FRAME));
				} catch {
					/* the reader is gone — the loop below ends and clears this */
				}
			}, opts.keepaliveMs ?? SSE_KEEPALIVE_MS);
			keepalive.unref?.();
			try {
				for await (const event of events) {
					controller.enqueue(encoder.encode(sseFrame(event)));
				}
				controller.close();
			} catch (e) {
				// An unexpected failure becomes a readable frame, never a half-open stream.
				const message = e instanceof Error ? e.message : String(e);
				try {
					controller.enqueue(encoder.encode(sseFrame({ type: 'error', message })));
					controller.close();
				} catch {
					/* already cancelled */
				}
			} finally {
				clearInterval(keepalive);
			}
		},
		cancel() {
			opts.abort.abort();
			void events.return?.(undefined);
		}
	});
	return new Response(stream, { headers: SSE_HEADERS });
}
