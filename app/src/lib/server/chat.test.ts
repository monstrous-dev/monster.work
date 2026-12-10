import type { AgentSessionEvent } from '@earendil-works/pi-coding-agent'; // types only
import { describe, expect, it, vi, type Mock } from 'vitest';
import {
	ChatError,
	ChatMessageInput,
	appendChatMessage,
	chatEvents,
	EventQueue,
	isTurnRunning,
	listChatMessages,
	publish,
	runTurn,
	sendChatMessage,
	sseFrame,
	sseResponse,
	streamCount,
	subscribeToItem,
	type ChatDeps,
	type StreamDeps
} from '$lib/server/chat';
import { createWorkItem, finishRun, startRun } from '$lib/server/workitems';
import { FakePiSession, deltaEvent, freshDb } from '$lib/server/testing';
import { PI_NOT_AUTHENTICATED, type ChatEvent, type ChatMessage, type RunSummary } from '$lib/types';

// ——— conversations, the bridge and the stream — a fake session stands in for the SDK ———

/** Any pi event shape the bridge reads, without spelling out the whole union. */
const event = (e: Record<string, unknown>): AgentSessionEvent => e as AgentSessionEvent;

function item() {
	const d = freshDb();
	const it = createWorkItem({ title: 'Fix the login button', spec: 'The login button never submits on Safari 17.' }, d);
	return { d, it };
}

interface TestDeps extends ChatDeps {
	getSession: Mock<() => Promise<FakePiSession>>;
	releaseSession: Mock<() => void>;
}

function deps(session: FakePiSession, database = freshDb(), ready = true): TestDeps {
	return {
		database,
		getSession: vi.fn(async () => session),
		releaseSession: vi.fn(),
		isReady: async () => ready,
		notAuthenticatedMessage: 'pi is not authenticated — test'
	};
}

const streamDeps = (database: ReturnType<typeof freshDb>, ready = true): StreamDeps => ({
	database,
	isReady: async () => ready,
	notAuthenticatedMessage: 'pi is not authenticated — test'
});

/** Everything a subscriber sees from now on, in order. */
function record(publicId: string): ChatEvent[] {
	const seen: ChatEvent[] = [];
	subscribeToItem(publicId, (e) => seen.push(e));
	return seen;
}

const idle = (publicId: string) => vi.waitFor(() => expect(isTurnRunning(publicId)).toBe(false));

/** Run a generator to completion; the frames, then the return value. */
async function drain<T, R>(gen: AsyncGenerator<T, R>): Promise<{ frames: T[]; result: R }> {
	const frames: T[] = [];
	let next = await gen.next();
	while (!next.done) {
		frames.push(next.value);
		next = await gen.next();
	}
	return { frames, result: next.value };
}

describe('EventQueue', () => {
	it('hands items over in order, waits when empty, and ends on close', async () => {
		const q = new EventQueue<number>();
		q.push(1);
		expect(await q.next()).toBe(1);
		let resolved: number | null | undefined;
		const waiting = q.next().then((v) => (resolved = v));
		await Promise.resolve();
		expect(resolved).toBeUndefined(); // still parked
		q.push(2);
		await waiting;
		expect(resolved).toBe(2);
		q.close();
		expect(await q.next()).toBeNull();
		q.push(3); // closed: dropped
		expect(await q.next()).toBeNull();
	});

	it('drain returns what is buffered without waiting', () => {
		const q = new EventQueue<string>();
		q.push('a');
		q.push('b');
		expect(q.drain()).toEqual(['a', 'b']);
		expect(q.drain()).toEqual([]);
	});
});

describe('runTurn — the SSE bridge', () => {
	it('subscribes BEFORE prompting, streams deltas in order, and returns the reply', async () => {
		const s = new FakePiSession();
		s.run = async (emit) => {
			emit(deltaEvent('Hel'));
			await Promise.resolve();
			emit(deltaEvent('lo'));
			s.finish('Hello');
		};
		const { frames, result } = await drain(runTurn(s, 'hi'));
		expect(frames).toEqual([
			{ type: 'delta', text: 'Hel' },
			{ type: 'delta', text: 'lo' }
		]);
		expect(result).toEqual({ text: 'Hello', error: null, aborted: false });
		// Literal user text: no slash-command or template expansion; subscribed first, detached after.
		expect(s.prompts).toEqual([['hi', { expandPromptTemplates: false }]]);
		expect(s.calls).toEqual(['subscribe', 'prompt']);
		expect(s.unsubscribed).toBe(1);
	});

	it('falls back to the streamed text when the session holds no finished reply', async () => {
		const s = new FakePiSession();
		s.run = (emit) => emit(deltaEvent('only streamed'));
		const { result } = await drain(runTurn(s, 'hi'));
		expect(result).toEqual({ text: 'only streamed', error: null, aborted: false });
	});

	it('surfaces a provider failure pi recorded on the message instead of throwing (gotcha #6)', async () => {
		const s = new FakePiSession();
		s.run = () => s.finish('', 'Provider stopped with: 429 rate limited');
		const { frames, result } = await drain(runTurn(s, 'hi'));
		expect(frames).toEqual([]);
		expect(result).toEqual({ text: '', error: 'Provider stopped with: 429 rate limited', aborted: false });
	});

	it('a rejected prompt becomes the turn’s error, and the listener is always removed', async () => {
		const s = new FakePiSession();
		s.run = () => {
			throw new Error('No API key found for anthropic.');
		};
		const { result } = await drain(runTurn(s, 'hi'));
		expect(result).toMatchObject({ text: '', error: 'No API key found for anthropic.' });
		expect(s.unsubscribed).toBe(1);
	});

	it('a provider failure after a good turn never repeats the good reply — pi skips failed replies in getLastAssistantText()', async () => {
		const s = new FakePiSession();
		s.finish('the old answer'); // a previous good turn, still the "last reply with text"
		s.run = () => s.finish('', 'Connection error.: connect ECONNREFUSED 127.0.0.1:5198'); // pi appends an empty failed reply
		expect(s.getLastAssistantText()).toBe('the old answer'); // the trap, as the real SDK sets it
		const { frames, result } = await drain(runTurn(s, 'again'));
		expect(frames).toEqual([]);
		expect(result).toEqual({
			text: '',
			error: 'Connection error.: connect ECONNREFUSED 127.0.0.1:5198',
			aborted: false
		});
	});

	it('never repeats the previous reply when this turn produced no assistant message', async () => {
		const s = new FakePiSession();
		s.finish('the old answer');
		s.run = () => {
			throw new Error('No API key found for anthropic.');
		};
		const { result } = await drain(runTurn(s, 'hi'));
		expect(result.text).toBe('');
		expect(result.error).toBe('No API key found for anthropic.');
	});

	it('reports an aborted run with its partial text; retries show up as status frames', async () => {
		const s = new FakePiSession();
		s.run = (emit) => {
			emit(event({ type: 'auto_retry_start', attempt: 1, maxAttempts: 3 }));
			emit(deltaEvent('par'));
			emit(event({ type: 'agent_settled', aborted: true }));
			s.finish('par');
		};
		const { frames, result } = await drain(runTurn(s, 'hi'));
		expect(frames).toEqual([
			{ type: 'status', text: 'Retrying (1/3)…' },
			{ type: 'delta', text: 'par' }
		]);
		expect(result).toEqual({ text: 'par', error: null, aborted: true });
	});
});

describe('persistence', () => {
	it('appends and lists the tail of a conversation, oldest first', () => {
		const { d, it } = item();
		expect(listChatMessages(it.id, d)).toEqual([]);
		const first = appendChatMessage(it.id, 'user', 'one', d);
		appendChatMessage(it.id, 'assistant', 'two', d);
		for (let i = 0; i < 5; i++) appendChatMessage(it.id, 'user', `u${i}`, d);
		expect(first).toMatchObject({ workItemId: it.id, role: 'user', content: 'one' });
		expect(listChatMessages(it.id, d).map((m) => m.content)).toEqual(['one', 'two', 'u0', 'u1', 'u2', 'u3', 'u4']);
		expect(listChatMessages(it.id, d, 3).map((m) => m.content)).toEqual(['u2', 'u3', 'u4']);
	});
});

describe('sendChatMessage', () => {
	it('refuses an empty, oversized or missing message with 400, the field named first', async () => {
		const { d } = item();
		const dd = deps(new FakePiSession(), d);
		for (const body of [{ text: '   ' }, { text: 'x'.repeat(8001) }, {}, undefined, 'text']) {
			const o = await sendChatMessage('any', body, dd);
			expect(o).toMatchObject({ ok: false, status: 400 });
			if (o.ok) return;
			expect(o.error).not.toBe('');
		}
		expect(await sendChatMessage('any', { text: '   ' }, dd)).toMatchObject({
			error: expect.stringMatching(/^text: /)
		});
		expect(ChatMessageInput.safeParse({ text: '  hello  ' }).data?.text).toBe('hello');
	});

	it('404 for an unknown item; 503 with a code when pi has no credentials — and nothing persisted', async () => {
		const { d, it } = item();
		const dd = deps(new FakePiSession(), d, false);
		expect(await sendChatMessage('nope', { text: 'hi' }, dd)).toEqual({
			ok: false,
			status: 404,
			error: 'work item not found'
		});
		expect(await sendChatMessage(it.publicId, { text: 'hi' }, dd)).toEqual({
			ok: false,
			status: 503,
			error: 'pi is not authenticated — test',
			code: PI_NOT_AUTHENTICATED
		});
		expect(listChatMessages(it.id, d)).toEqual([]);
		expect(dd.getSession).not.toHaveBeenCalled();
		expect(isTurnRunning(it.publicId)).toBe(false);
	});

	it('stores the user message, returns at once, and streams the whole turn to the item’s streams', async () => {
		const s = new FakePiSession();
		const { d, it } = item();
		s.run = async (emit) => {
			emit(deltaEvent('Hel'));
			emit(deltaEvent('lo'));
			s.finish('Hello');
		};
		const seen = record(it.publicId);
		const dd = deps(s, d);
		const o = await sendChatMessage(it.publicId, { text: '  What is wrong here?  ' }, dd);
		if (!o.ok) throw new Error(o.error);
		expect(o.message).toMatchObject({ role: 'user', content: 'What is wrong here?' });
		await idle(it.publicId); // the request returned long before the turn did
		expect(s.prompts).toHaveLength(1);

		expect(seen.map((e) => e.type)).toEqual(['user', 'status', 'delta', 'delta', 'assistant', 'done']);
		expect(seen[0]).toEqual({ type: 'user', message: o.message });
		expect(seen[2]).toEqual({ type: 'delta', text: 'Hel' });
		expect(seen.at(-1)).toEqual({ type: 'done', aborted: false });
		const stored = listChatMessages(it.id, d);
		expect(stored.map((m) => [m.role, m.content])).toEqual([
			['user', 'What is wrong here?'],
			['assistant', 'Hello']
		]);
		expect((seen[4] as { message: ChatMessage }).message.id).toBe(stored[1].id);
		expect(dd.releaseSession).toHaveBeenCalledTimes(1);
		expect(dd.releaseSession).toHaveBeenCalledWith(it.publicId);
	});

	it('a failed turn ends as one assistant record carrying the reason — in the flow, so in the transcript', async () => {
		const s = new FakePiSession();
		const { d, it } = item();
		s.run = () => s.finish('', 'Provider stopped with: 401 unauthorized');
		const seen = record(it.publicId);
		expect((await sendChatMessage(it.publicId, { text: 'hi' }, deps(s, d))).ok).toBe(true);
		await idle(it.publicId);
		expect(seen.map((e) => e.type)).toEqual(['user', 'status', 'assistant', 'done']);
		expect((seen[2] as { message: ChatMessage }).message.content).toBe('⚠ Provider stopped with: 401 unauthorized');
		expect(listChatMessages(it.id, d).map((m) => m.content)).toEqual([
			'hi',
			'⚠ Provider stopped with: 401 unauthorized'
		]);

		// Partial text before the failure is kept, with the reason under it.
		s.run = (emit) => {
			emit(deltaEvent('partial'));
			s.finish('partial', 'Provider stopped with: 500');
		};
		await sendChatMessage(it.publicId, { text: 'again' }, deps(s, d));
		await idle(it.publicId);
		expect(listChatMessages(it.id, d).at(-1)?.content).toBe('partial\n\n⚠ Provider stopped with: 500');
	});

	it('one turn at a time: a second message while the manager answers is a 409 and is not stored', async () => {
		const s = new FakePiSession();
		const { d, it } = item();
		let release!: () => void;
		let blockFirst = true;
		s.run = async () => {
			if (blockFirst) {
				// Only the first turn hangs; the second answers at once.
				blockFirst = false;
				await new Promise<void>((r) => (release = r));
			}
			s.finish('done');
		};
		const dd = deps(s, d);
		expect((await sendChatMessage(it.publicId, { text: 'one' }, dd)).ok).toBe(true);
		expect(await sendChatMessage(it.publicId, { text: 'two' }, dd)).toEqual({
			ok: false,
			status: 409,
			error: 'the manager is still answering — wait for it or stop it'
		});
		expect(listChatMessages(it.id, d)).toHaveLength(1);
		release();
		await idle(it.publicId);
		expect((await sendChatMessage(it.publicId, { text: 'two' }, dd)).ok).toBe(true);
		await idle(it.publicId);
		expect(listChatMessages(it.id, d).map((m) => m.content)).toEqual(['one', 'done', 'two', 'done']);
	});

	it('a session that cannot be created tells the streams why, with the error’s code', async () => {
		const { d, it } = item();
		const seen = record(it.publicId);
		const dd = deps(new FakePiSession(), d);
		dd.getSession = vi.fn(async () => {
			throw new ChatError(503, 'pi is not authenticated — late', PI_NOT_AUTHENTICATED);
		});
		expect((await sendChatMessage(it.publicId, { text: 'hi' }, dd)).ok).toBe(true);
		await idle(it.publicId);
		expect(seen.map((e) => e.type)).toEqual(['user', 'error', 'done']);
		expect(seen[1]).toEqual({ type: 'error', message: 'pi is not authenticated — late', code: PI_NOT_AUTHENTICATED });
		expect(dd.releaseSession).toHaveBeenCalledWith(it.publicId);
	});
});

describe('chatEvents + sseResponse — the wire', () => {
	it('replays the history, says ready, then hands over live frames in order', async () => {
		const { d, it } = item();
		appendChatMessage(it.id, 'user', 'before', d);
		const abort = new AbortController();
		const events = chatEvents(it, streamDeps(d), abort.signal);
		const history = await events.next();
		expect(history.value).toEqual({
			type: 'history',
			messages: [expect.objectContaining({ role: 'user', content: 'before' })]
		});
		expect((await events.next()).value).toEqual({ type: 'ready' });
		publish(it.publicId, { type: 'delta', text: 'a' });
		publish(it.publicId, { type: 'done', aborted: false });
		expect((await events.next()).value).toEqual({ type: 'delta', text: 'a' });
		expect((await events.next()).value).toEqual({ type: 'done', aborted: false });
		expect(streamCount(it.publicId)).toBe(1);
		abort.abort();
		expect((await events.next()).done).toBe(true);
		expect(streamCount(it.publicId)).toBe(0);
	});

	it('replays the latest failed run after the history — the evidence survives a fresh open', async () => {
		const { d, it } = item();
		const run = startRun(it.id, d);
		// Run 21's shape: a stack trace far longer than any cap the ledger ever had.
		const summary = 'Uncaught Error: assertion failed\n    at Queue.pop (src/queue.ts:42:11)\n'.repeat(12);
		finishRun(
			run.id,
			{
				status: 'failed',
				runId: 'tiny-kernel-21',
				receipt: {
					outcome: 'task_failure',
					code: 'structured_output_invalid',
					retryable: false,
					summary,
					error: 'the closing JSON block never arrived'
				}
			},
			d
		);
		const abort = new AbortController();
		const events = chatEvents(it, streamDeps(d), abort.signal);
		expect((await events.next()).value.type).toBe('history');
		const frame = await events.next();
		expect(frame.value).toMatchObject({ type: 'run' });
		const replayed = (frame.value as { type: 'run'; run: RunSummary }).run;
		expect(replayed.id).toBe(run.id);
		expect(replayed.status).toBe('failed');
		expect(replayed.receipt).toMatchObject({ outcome: 'task_failure', code: 'structured_output_invalid' });
		// The FULL summary rides the wire — the panel never sees a truncated stack.
		expect(replayed.receipt?.summary).toBe(summary);
		expect(replayed.receipt?.summary?.length).toBeGreaterThan(500);
		// The artifact link names the zsresult file a person used to open by hand.
		expect(replayed.artifactPath).toContain(it.publicId);
		expect(replayed.artifactPath).toContain(`run-${run.id}.zsresult.json`);
		expect((await events.next()).value).toEqual({ type: 'ready' });
		abort.abort();
	});

	it('a passed or absent latest run replays no card — only a failure is evidence', async () => {
		const { d, it } = item();
		const run = startRun(it.id, d);
		finishRun(run.id, { status: 'done', runId: 'zs-1', receipt: { outcome: 'completed' } }, d);
		const events = chatEvents(it, streamDeps(d), new AbortController().signal);
		expect((await events.next()).value.type).toBe('history');
		expect((await events.next()).value).toEqual({ type: 'ready' });

		const fresh = item();
		const empty = chatEvents(fresh.it, streamDeps(fresh.d), new AbortController().signal);
		expect((await empty.next()).value.type).toBe('history');
		expect((await empty.next()).value).toEqual({ type: 'ready' });
	});

	it('without credentials: one readable error frame with a code, then the stream ends', async () => {
		const { d, it } = item();
		const events = chatEvents(it, streamDeps(d, false), new AbortController().signal);
		expect((await events.next()).value).toEqual({ type: 'history', messages: [] });
		expect((await events.next()).value).toEqual({
			type: 'error',
			message: 'pi is not authenticated — test',
			code: PI_NOT_AUTHENTICATED
		});
		expect((await events.next()).done).toBe(true);
		expect(streamCount(it.publicId)).toBe(0);
	});

	it('frames every event as one data: line and closes after the last', async () => {
		async function* source(): AsyncGenerator<ChatEvent> {
			yield { type: 'ready' };
			yield { type: 'delta', text: 'a' };
		}
		const res = sseResponse(source(), { abort: new AbortController() });
		expect(res.headers.get('content-type')).toBe('text/event-stream; charset=utf-8');
		expect(res.headers.get('cache-control')).toBe('no-cache, no-transform');
		expect(res.headers.get('x-accel-buffering')).toBe('no');
		expect(sseFrame({ type: 'ready' })).toBe('data: {"type":"ready"}\n\n');
		expect(await res.text()).toBe('data: {"type":"ready"}\n\ndata: {"type":"delta","text":"a"}\n\n');
	});

	it('keeps a silent stream alive with comment frames (gotcha #7)', async () => {
		let release!: () => void;
		async function* source(): AsyncGenerator<ChatEvent> {
			yield { type: 'ready' };
			await new Promise<void>((r) => (release = r));
			yield { type: 'done', aborted: false };
		}
		const res = sseResponse(source(), { abort: new AbortController(), keepaliveMs: 10 });
		const reader = res.body!.getReader();
		const decoder = new TextDecoder();
		let text = '';
		while (!text.includes(': keepalive\n\n')) text += decoder.decode((await reader.read()).value, { stream: true });
		expect(text.startsWith('data: {"type":"ready"}\n\n')).toBe(true);
		release();
		for (;;) {
			const chunk = await reader.read();
			if (chunk.done) break;
			text += decoder.decode(chunk.value, { stream: true });
		}
		expect(text.endsWith('data: {"type":"done","aborted":false}\n\n')).toBe(true);
	});

	it('a cancelled reader lets go of its subscription at once, even while parked on an empty queue', async () => {
		const { d, it } = item();
		const abort = new AbortController();
		const res = sseResponse(chatEvents(it, streamDeps(d), abort.signal), { abort });
		const reader = res.body!.getReader();
		await reader.read(); // the history frame
		expect(streamCount(it.publicId)).toBe(1);
		await reader.cancel();
		await vi.waitFor(() => expect(streamCount(it.publicId)).toBe(0));
	});
});
