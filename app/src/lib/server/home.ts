import type { DatabaseSync, SQLOutputValue } from 'node:sqlite';
import { db } from '$lib/server/db';
import { ChatError, ChatMessageInput, EventQueue, runTurn, sseResponse, type PiSessionLike } from '$lib/server/chat';
import { expandAttachments, promptWithAttachments, type ExpandedAttachments } from '$lib/server/attachments';
import { describeZodIssues } from '$lib/server/validation';
import { PI_NOT_AUTHENTICATED, type ChatEvent, type ChatMessage, type ChatRole } from '$lib/types';

// ——— The home conversation (the chat-first homepage): one persistent conductor, no work item ———
// Same three parts as chat.ts, on its own table (home_messages, workItemId-less) and its own fan-out
// key. The turn itself runs through chat.ts runTurn, so the SSE wire, keepalives and the "one
// assistant record per turn, whatever happened" rule are shared, not duplicated.

type Row = Record<string, SQLOutputValue>;

const num = (v: SQLOutputValue | undefined): number => Number(v);
const str = (v: SQLOutputValue | undefined): string => String(v ?? '');

export const HOME_REPLAY_LIMIT = 60;

function toMessage(r: Row): ChatMessage {
	return {
		id: num(r.id),
		workItemId: null,
		role: str(r.role) as ChatRole,
		content: str(r.content),
		createdAt: str(r.createdAt)
	};
}

export function appendHomeMessage(role: ChatRole, content: string, database: DatabaseSync = db()): ChatMessage {
	const createdAt = new Date().toISOString();
	const r = database
		.prepare('INSERT INTO home_messages (role, content, createdAt) VALUES (?, ?, ?)')
		.run(role, content, createdAt);
	const row = database.prepare('SELECT * FROM home_messages WHERE id = ?').get(Number(r.lastInsertRowid));
	if (!row) throw new Error(`home message #${Number(r.lastInsertRowid)} vanished right after insert`);
	return toMessage(row);
}

export function listHomeMessages(database: DatabaseSync = db(), limit = HOME_REPLAY_LIMIT): ChatMessage[] {
	return database.prepare('SELECT * FROM home_messages ORDER BY id DESC LIMIT ?').all(limit).map(toMessage).reverse();
}

// ——— fan-out: one channel for the one conversation ———

type Listener = (event: ChatEvent) => void;
const listeners = new Set<Listener>();
let running = false;

function subscribe(listener: Listener): () => void {
	listeners.add(listener);
	return () => listeners.delete(listener);
}

function publish(event: ChatEvent): void {
	for (const listener of listeners) listener(event);
}

export function isHomeTurnRunning(): boolean {
	return running;
}

export function homeStreamCount(): number {
	return listeners.size;
}

/**
 * Publish onto the home conversation from outside a turn (the workbench's outcome cards: a run
 * settles anywhere in the ledger, and the conductor's chat shows the card). Safe when nobody
 * listens — the frame is dropped.
 */
export function publishHomeEvent(event: ChatEvent): void {
	publish(event);
}

export interface HomeDeps {
	database?: DatabaseSync;
	/** The conductor's session, created or reused; throws ChatError when pi has no credentials. */
	getSession: () => Promise<PiSessionLike>;
	releaseSession: () => void;
	isReady: () => Promise<boolean>;
	notAuthenticatedMessage: string;
}

export type HomeSendOutcome =
	{ ok: true; message: ChatMessage } | { ok: false; status: number; error: string; code?: string };

/** Accept one message for the conductor: validate, check pi, persist, publish, hand the turn to the background (202). */
export async function sendHomeMessage(body: unknown, deps: HomeDeps): Promise<HomeSendOutcome> {
	const parsed = ChatMessageInput.safeParse(body);
	if (!parsed.success) return { ok: false, status: 400, error: describeZodIssues(parsed.error.issues) };
	if (running) return { ok: false, status: 409, error: 'the Chief is still answering — wait for it or stop it' };
	running = true;
	let handedOff = false;
	try {
		if (!(await deps.isReady())) {
			return { ok: false, status: 503, error: deps.notAuthenticatedMessage, code: PI_NOT_AUTHENTICATED };
		}
		// The conductor has no single workspace — the panel hands out absolute paths, so no root.
		const expanded = expandAttachments(parsed.data, undefined);
		const message = appendHomeMessage('user', parsed.data.text + (expanded.display ?? ''), deps.database);
		publish({ type: 'user', message });
		handedOff = true;
		void runHomeTurn(promptWithAttachments(parsed.data.text, expanded), expanded, deps);
		return { ok: true, message };
	} catch (e) {
		return { ok: false, status: 500, error: e instanceof Error ? e.message : String(e) };
	} finally {
		if (!handedOff) running = false;
	}
}

async function runHomeTurn(text: string, expanded: ExpandedAttachments, deps: HomeDeps): Promise<void> {
	const emit = (event: ChatEvent) => publish(event);
	try {
		let session: PiSessionLike;
		try {
			session = await deps.getSession();
		} catch (e) {
			emit({
				type: 'error',
				message: e instanceof Error ? e.message : String(e),
				code: e instanceof ChatError ? e.code : undefined
			});
			emit({ type: 'done', aborted: false });
			return;
		}
		emit({ type: 'status', text: 'thinking…' });
		const turn = runTurn(session, text, { images: expanded.images });
		let next = await turn.next();
		while (!next.done) {
			emit(next.value);
			next = await turn.next();
		}
		const result = next.value;
		if (result.text || result.error) {
			const content = result.error
				? result.text
					? `${result.text}\n\n⚠ ${result.error}`
					: `⚠ ${result.error}`
				: result.text;
			const message = appendHomeMessage('assistant', content, deps.database);
			emit({ type: 'assistant', message });
		}
		emit({ type: 'done', aborted: result.aborted });
	} catch (e) {
		emit({ type: 'error', message: e instanceof Error ? e.message : String(e) });
		emit({ type: 'done', aborted: false });
	} finally {
		running = false;
		deps.releaseSession();
	}
}

/** Replay + live for the home stream; same ordering guarantee as chat.ts chatEvents. */
export interface HomeStreamDeps {
	database?: DatabaseSync;
	/** The ACTIVE session's transcript, read fresh per connection — the pi session file is the truth. */
	history: () => ChatMessage[];
	isReady: () => Promise<boolean>;
	notAuthenticatedMessage: string;
}

export async function* homeEvents(deps: HomeStreamDeps, signal?: AbortSignal): AsyncGenerator<ChatEvent> {
	const queue = new EventQueue<ChatEvent>();
	const unsubscribe = subscribe((event) => queue.push(event));
	const onAbort = () => queue.close();
	signal?.addEventListener('abort', onAbort, { once: true });
	try {
		const messages = deps.history();
		yield { type: 'history', messages };
		const seen = new Set(messages.map((m) => m.id));
		const buffered = queue.drain().filter((event) => {
			const id = event.type === 'user' || event.type === 'assistant' ? event.message.id : null;
			return id === null || !seen.has(id);
		});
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

/** A streaming response over the home events (same wire as the item stream). */
export function homeSseResponse(events: AsyncGenerator<ChatEvent>, opts: { abort: AbortController }): Response {
	return sseResponse(events, opts);
}

export { ChatError };
