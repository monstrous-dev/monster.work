import type { AgentSessionEvent } from '@earendil-works/pi-coding-agent'; // types only
import { describe, expect, it, vi, type Mock } from 'vitest';
import { homeEvents, homeStreamCount, isHomeTurnRunning, sendHomeMessage, type HomeDeps } from '$lib/server/home';
import { appendHomeMessage, listHomeMessages } from '$lib/server/home';
import { tokenFromQuery } from '$lib/server/gate';
import type { PiSessionLike } from '$lib/server/chat';
import { FakePiSession, deltaEvent, freshDb } from '$lib/server/testing';
import { createWorkItem, getWorkItemByPublicId } from '$lib/server/workitems';
import { homeTools } from '$lib/server/home-tools';

// zeroshot is never really probed or spawned in these tests.
vi.mock('$lib/server/zeroshot', async (orig) => {
	const actual = await orig<typeof import('$lib/server/zeroshot')>();
	return {
		...actual,
		probeZeroshot: vi.fn(() => null),
		startZeroshotRun: vi.fn(() => {
			throw new Error('not in tests');
		})
	};
});
import { PI_NOT_AUTHENTICATED, type ChatEvent } from '$lib/types';

// ——— the home conversation and the conductor's tools — no SDK, no pi, no zeroshot ———

const toolStart = (id: string, name: string): AgentSessionEvent =>
	({ type: 'tool_execution_start', toolCallId: id, toolName: name, args: {} }) as unknown as AgentSessionEvent;
const toolEnd = (id: string, name: string, text: string, isError = false): AgentSessionEvent =>
	({
		type: 'tool_execution_end',
		toolCallId: id,
		toolName: name,
		isError,
		result: { content: [{ type: 'text', text }] }
	}) as unknown as AgentSessionEvent;

/** A fake session that files work through a tool call, then answers. */
function filingSession() {
	const s = new FakePiSession();
	s.run = async (emit) => {
		emit(toolStart('t1', 'file_work'));
		emit(toolEnd('t1', 'file_work', 'Filed "X" (intake) → /work/abcdefgh-1234-5678-90ab-cccccccccccc'));
		emit(deltaEvent('Filed it for you.'));
		s.finish('Filed it for you.');
	};
	return s;
}

function deps<T extends PiSessionLike>(
	session: T,
	ready = true
): HomeDeps & { getSession: Mock<() => Promise<T>>; releaseSession: Mock } {
	return {
		database: freshDb(),
		getSession: vi.fn(async () => session),
		releaseSession: vi.fn(),
		isReady: async () => ready,
		notAuthenticatedMessage: 'pi is not authenticated — test'
	};
}

describe('home conversation', () => {
	it('history comes from the injected reader (the active session), appends still persist as the audit trail', async () => {
		const d = freshDb();
		appendHomeMessage('user', 'hi', d);
		appendHomeMessage('assistant', 'hello', d);
		expect(listHomeMessages(d).map((m) => m.content)).toEqual(['hi', 'hello']);
		// The wire history is the ACTIVE pi session's transcript — a blank chat replays nothing,
		// a resumed session replays its own words — never the global home_messages table.
		const stream = homeEvents({
			database: d,
			history: () => [],
			isReady: async () => true,
			notAuthenticatedMessage: 'x'
		});
		// A live stream never ends on its own: read the opening frames, then close it.
		const first = await stream.next();
		expect(first.value).toMatchObject({ type: 'history' });
		expect((first.value as { messages: unknown[] }).messages).toHaveLength(0);
		const second = await stream.next();
		expect(second.value).toEqual({ type: 'ready' });
		expect(homeStreamCount()).toBe(1);
		await stream.return(undefined);
		expect(homeStreamCount()).toBe(0);
	});

	it('streams tool chips from the session events, in order, ending in done', async () => {
		const session = filingSession();
		const abort = new AbortController();
		const stream = homeEvents(
			{ database: freshDb(), history: () => [], isReady: async () => true, notAuthenticatedMessage: 'x' },
			abort.signal
		);
		await stream.next(); // history (empty)
		const seen: ChatEvent[] = [];
		const pump = (async () => {
			for await (const e of stream) seen.push(e);
		})();
		const out = await sendHomeMessage({ text: 'file a bug' }, deps(session));
		expect(out.ok).toBe(true);
		await vi.waitFor(() => expect(seen.some((e) => e.type === 'done')).toBe(true), { timeout: 2000 });
		abort.abort(); // closes the queue first, so the parked next() lets go at once
		await pump;
		const phases = seen.filter((e) => e.type === 'tool').map((e) => (e as { phase: string }).phase);
		expect(phases).toEqual(['start', 'end']);
		const chip = seen.find((e) => e.type === 'tool' && e.phase === 'end');
		expect(chip).toMatchObject({ toolName: 'file_work', ok: true });
		expect(seen.at(-1)).toMatchObject({ type: 'done', aborted: false });
		expect(isHomeTurnRunning()).toBe(false);
	});

	it('refuses when pi is not authenticated, with the code the UI keys on', async () => {
		const out = await sendHomeMessage({ text: 'hello' }, deps(filingSession(), false));
		expect(out).toEqual({
			ok: false,
			status: 503,
			error: 'pi is not authenticated — test',
			code: PI_NOT_AUTHENTICATED
		});
		expect(isHomeTurnRunning()).toBe(false);
	});

	it('rejects thin input', async () => {
		const out = await sendHomeMessage({ text: '' }, deps(filingSession()));
		expect(out.ok).toBe(false);
		if (!out.ok) expect(out.status).toBe(400);
	});

	it('one turn at a time: a second send is refused while the first runs', async () => {
		const { FakePiSession } = await import('$lib/server/testing');
		const slow = new FakePiSession();
		let release!: () => void;
		slow.run = () => new Promise<void>((r) => (release = r));
		const first = await sendHomeMessage({ text: 'one' }, deps(slow));
		expect(first.ok).toBe(true);
		const second = await sendHomeMessage({ text: 'two' }, deps(slow));
		expect(second).toMatchObject({ ok: false, status: 409 });
		release();
		slow.finish('done');
		await vi.waitFor(() => expect(isHomeTurnRunning()).toBe(false), { timeout: 2000 });
	});
});

describe('the conductor tools', () => {
	it('are exactly fourteen, with the names the prompt promises', () => {
		expect(homeTools.map((t) => t.name).sort()).toEqual([
			'add_steering',
			'file_work',
			'get_item',
			'ledger_summary',
			'list_items',
			'list_projects',
			'resume_run',
			'run_item',
			'run_logs',
			'run_status',
			'serve_project',
			'set_delivery',
			'stop_project_server',
			'stop_run'
		]);
	});

	it('list_projects answers from the registry, empty or not', async () => {
		const tool = homeTools.find((t) => t.name === 'list_projects')!;
		const r = await tool.execute('x', {}, undefined, undefined, {} as never);
		expect(r.content[0]).toMatchObject({ type: 'text' });
		expect(r.isError).toBeFalsy();
	});

	it('ledger_summary reads the board', async () => {
		const d = freshDb();
		createWorkItem({ title: 'a', spec: 'a spec long enough' }, d);
		const tool = homeTools.find((t) => t.name === 'ledger_summary')!;
		// The tools use the app database singleton; point it at a fresh file via the env home.
		const r = await tool.execute('x', {}, undefined, undefined, {} as never);
		expect(r.content[0]).toMatchObject({ type: 'text' });
	});

	it('get_item answers an error for an unknown id', async () => {
		const tool = homeTools.find((t) => t.name === 'get_item')!;
		const r = await tool.execute('x', { publicId: 'nope' }, undefined, undefined, {} as never);
		expect(r.isError).toBe(true);
	});

	it('file_work validates through the intake contract', async () => {
		const tool = homeTools.find((t) => t.name === 'file_work')!;
		const r = await tool.execute('x', { title: 'ab', spec: 'short' }, undefined, undefined, {} as never);
		expect(r.isError).toBe(true);
		expect((r.content[0] as { text: string }).text).toMatch(/title needs at least 3/);
	});

	it('set_delivery refuses an unknown level and a finished item, and sets it otherwise', async () => {
		// The tools write through the app's ledger singleton — a private temp home under vitest.setup.ts.
		const real = createWorkItem({ title: 'Deliver me too', spec: 'A spec that is long enough for the contract.' });
		const tool = homeTools.find((t) => t.name === 'set_delivery')!;
		const bad = await tool.execute(
			'x',
			{ publicId: real.publicId, level: 'teleport' },
			undefined,
			undefined,
			{} as never
		);
		expect(bad.isError).toBe(true);
		expect((bad.content[0] as { text: string }).text).toMatch(/unknown delivery level/);
		const ok = await tool.execute('x', { publicId: real.publicId, level: 'pr' }, undefined, undefined, {} as never);
		expect(ok.isError).toBeFalsy();
		expect((ok.content[0] as { text: string }).text).toMatch(/set to pr/);
		expect(getWorkItemByPublicId(real.publicId)).toMatchObject({ deliveryLevel: 'pr' });
	});

	it('run_item refuses without the zeroshot CLI', async () => {
		const item = createWorkItem({ title: 't', spec: 'a spec long enough for the test' });
		const tool = homeTools.find((t) => t.name === 'run_item')!;
		const r = await tool.execute('x', { publicId: item.publicId }, undefined, undefined, {} as never);
		expect(r.isError).toBe(true);
		expect((r.content[0] as { text: string }).text).toMatch(/zeroshot CLI not on PATH/);
	});
});

describe('gate — the home stream may carry the token by query', () => {
	it('accepts ?token= on /api/home/chat GET only', () => {
		expect(tokenFromQuery('GET', '/api/home/chat', new URLSearchParams('token=abc'))).toBe('abc');
		expect(tokenFromQuery('POST', '/api/home/chat', new URLSearchParams('token=abc'))).toBeNull();
		expect(tokenFromQuery('GET', '/api/home/chat/stop', new URLSearchParams('token=abc'))).toBeNull();
	});
});
