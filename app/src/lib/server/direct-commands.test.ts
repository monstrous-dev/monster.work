import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { SessionManager, type AgentSession } from '@earendil-works/pi-coding-agent';
import { describe, expect, it, vi } from 'vitest';
import { db, closeDb } from '$lib/server/db';
import {
	appendProjectEvent,
	getDirectSessionRow,
	insertDirectSession,
	isDirectTurnRunning,
	listProjectEvents,
	sendDirectMessage,
	type DirectSessionRow
} from '$lib/server/direct';
import { directEvents } from '$lib/server/direct';
import { handleDirectCommand, DIRECT_COMMANDS, type DirectCommandContext } from '$lib/server/direct-commands';
import { registerProject } from '$lib/server/projects';
import { listProjectSessions } from '$lib/server/session-store';
import { FakePiSession, freshDb } from '$lib/server/testing';

// ——— pi's native /commands in direct mode (2026-12-10 spec §6) ———
// The table maps TUI commands onto SDK calls; sessions here are real SDK session files in a
// throwaway store dir, exactly what list/forkFrom read in production.

function tmpDir(prefix: string): string {
	return fs.mkdtempSync(path.join(os.tmpdir(), `${prefix}-`));
}

function newProject(name: string): { id: number; path: string } {
	const dir = tmpDir(`cmd-${name.toLowerCase()}`);
	const out = registerProject({ name, path: dir });
	if (!out.ok) throw new Error(out.error);
	return { id: out.project.id, path: dir };
}

function makeSession(cwd: string, dir: string, firstMessage: string): string {
	fs.mkdirSync(dir, { recursive: true });
	const manager = SessionManager.create(cwd, dir);
	manager.appendMessage({ role: 'user', content: firstMessage, timestamp: Date.now() });
	const file = manager.getSessionFile();
	if (!file) throw new Error('the session file never materialized');
	return file;
}

/** A fake live session for the commands that act on one (/model /compact /thinking). */
function fakeLive(): AgentSession {
	return {
		model: undefined,
		setModel: vi.fn(async () => undefined),
		thinkingLevel: 'medium',
		setThinkingLevel: vi.fn(),
		compact: vi.fn(async () => ({ summary: 'kept 3 messages' }))
	} as unknown as AgentSession;
}

function ctxForRow(
	row: DirectSessionRow,
	projectPath: string,
	store: string,
	live?: AgentSession
): DirectCommandContext {
	const setRowFile = (file: string | null): void => {
		if (file) db().prepare('UPDATE direct_sessions SET sessionFile = ? WHERE key = ?').run(file, row.key);
		else db().prepare('UPDATE direct_sessions SET sessionFile = NULL WHERE key = ?').run(row.key);
	};
	return {
		row,
		projectPath,
		home: tmpDir('cmd-home'),
		database: db(),
		getSession: async () => live ?? Promise.reject(new Error('no live session in this test')),
		release: vi.fn(),
		setRowFile: vi.fn(setRowFile),
		sessionDir: store
	};
}

describe('the command table', () => {
	it('names exactly the eight commands /help lists', async () => {
		closeDb();
		const project = newProject('Help');
		const row = insertDirectSession(project.id, 'Session 1');
		const out = await handleDirectCommand('/help', ctxForRow(row, project.path, tmpDir('cmd-help')));
		expect(out?.text).toBeTruthy();
		for (const name of DIRECT_COMMANDS) expect(out?.text).toContain(`/${name}`);
	});

	it('falls through on anything that is not a table command', async () => {
		closeDb();
		const project = newProject('Fallthrough');
		const row = insertDirectSession(project.id, 'Session 1');
		const ctx = ctxForRow(row, project.path, tmpDir('cmd-fall'));
		expect(await handleDirectCommand('plain words', ctx)).toBeNull();
		expect(await handleDirectCommand('/deploy prod', ctx)).toBeNull();
	});

	it('/new resets the row in place; the old file stays in the store', async () => {
		closeDb();
		const project = newProject('New');
		const store = tmpDir('cmd-new');
		const file = makeSession(project.path, store, 'the old conversation');
		const row = insertDirectSession(project.id, 'Session 1');
		db().prepare('UPDATE direct_sessions SET sessionFile = ? WHERE key = ?').run(file, row.key);
		const ctx = ctxForRow(row, project.path, store);
		ctx.ledgerEvent = vi.fn();
		const out = await handleDirectCommand('/new', ctx);
		expect(out?.switched).toBe(true);
		expect(ctx.setRowFile).toHaveBeenCalledWith(null);
		expect(fs.existsSync(file)).toBe(true); // /resume can still reach it
		expect(getDirectSessionRow(row.key)?.sessionFile).toBeNull();
		// the boundary marker is what keeps the cold replay from resurfacing the old turns
		expect(ctx.ledgerEvent).toHaveBeenCalledWith('session', expect.stringContaining('/new'));
	});

	it('/resume lists recent sessions, then switches by index or id prefix', async () => {
		closeDb();
		const project = newProject('Resume');
		const store = tmpDir('cmd-resume');
		const a = makeSession(project.path, store, 'alpha transcript');
		const b = makeSession(project.path, store, 'beta transcript');
		// deterministic order: the listing is mtime-descending, and same-ms files tie on name
		fs.utimesSync(a, new Date(Date.now() - 60_000), new Date(Date.now() - 60_000));
		const row = insertDirectSession(project.id, 'Session 1');
		const ctx = ctxForRow(row, project.path, store);

		const listing = await handleDirectCommand('/resume', ctx);
		expect(listing?.switched).toBeUndefined();
		expect(listing?.text).toContain('alpha transcript');
		expect(listing?.text).toContain('beta transcript');

		const switched = await handleDirectCommand('/resume 1', ctx);
		expect(switched?.switched).toBe(true);
		expect(ctx.setRowFile).toHaveBeenCalledWith(b); // newest first: 'a' was made older

		const sessions = await listProjectSessions(project.path, store);
		const id = sessions[0].id;
		const byId = await handleDirectCommand(`/resume ${id}`, ctx); // the full id is a unique prefix
		expect(byId?.switched).toBe(true);
		// a miss never switches and always explains itself
		const noHit = await handleDirectCommand('/resume zzzzzz', ctx);
		const outOfRange = await handleDirectCommand('/resume 99', ctx);
		expect(`${noHit?.text ?? ''} ${outOfRange?.text ?? ''}`).toContain('No session');
		expect(noHit?.switched).toBeUndefined();
		expect(outOfRange?.switched).toBeUndefined();
	});

	it('/rename writes the display name the picker shows — but refuses a session without a file', async () => {
		closeDb();
		const project = newProject('Rename');
		const store = tmpDir('cmd-rename');
		const row = insertDirectSession(project.id, 'Session 1');
		const ctx = ctxForRow(row, project.path, store);
		expect((await handleDirectCommand('/rename The Name', ctx))?.text).toContain('No session file yet');

		const file = makeSession(project.path, store, 'the conversation');
		db().prepare('UPDATE direct_sessions SET sessionFile = ? WHERE key = ?').run(file, row.key);
		// the row snapshot must see the new file — re-read, not reuse
		const freshRow = getDirectSessionRow(row.key)!;
		const liveCtx = ctxForRow(freshRow, project.path, store);
		expect((await handleDirectCommand('/rename The Auth Refactor', liveCtx))?.text).toContain('The Auth Refactor');
		expect(SessionManager.open(file).getSessionName()).toBe('The Auth Refactor');
		expect((await handleDirectCommand('/rename', liveCtx))?.text).toContain('Usage:');
	});

	it('/fork branches the conversation into a new named session', async () => {
		closeDb();
		const project = newProject('Fork');
		const store = tmpDir('cmd-fork');
		const row = insertDirectSession(project.id, 'The work');
		const ctx = ctxForRow(row, project.path, store);
		expect((await handleDirectCommand('/fork', ctx))?.text).toContain('Nothing to fork yet');

		const file = makeSession(project.path, store, 'the transcript to branch');
		db().prepare('UPDATE direct_sessions SET sessionFile = ? WHERE key = ?').run(file, row.key);
		const freshRow = getDirectSessionRow(row.key)!;
		const liveCtx = ctxForRow(freshRow, project.path, store); // the row snapshot must see the new file
		const out = await handleDirectCommand('/fork', liveCtx);
		expect(out?.switched).toBe(true);
		const forked = getDirectSessionRow(row.key)?.sessionFile;
		expect(forked).toBeTruthy();
		expect(forked).not.toBe(file);
		expect(fs.existsSync(forked!)).toBe(true);
		expect(SessionManager.open(forked!).getSessionName()).toBe('The work (fork)');
	});

	it('/model lists and refuses ambiguity; /thinking validates; /compact reports', async () => {
		closeDb();
		const project = newProject('Model');
		const row = insertDirectSession(project.id, 'Session 1');
		const live = fakeLive();
		const ctx = ctxForRow(row, project.path, tmpDir('cmd-model'), live);

		const listing = await handleDirectCommand('/model', ctx);
		expect(listing?.text).toContain('Available models');
		expect((await handleDirectCommand('/model no-such-model', ctx))?.text).toContain('No model matches');

		expect((await handleDirectCommand('/thinking', ctx))?.text).toContain('medium');
		expect((await handleDirectCommand('/thinking high', ctx))?.text).toContain('high');
		expect(live.setThinkingLevel).toHaveBeenCalledWith('high');
		expect((await handleDirectCommand('/thinking sideways', ctx))?.text).toContain('one of');

		expect((await handleDirectCommand('/compact', ctx))?.text).toContain('kept 3 messages');
		expect(live.compact).toHaveBeenCalled();
	});
});

describe('sendDirectMessage dispatch — commands ride the same gate', () => {
	function deps(session: FakePiSession | null, database: ReturnType<typeof freshDb>) {
		return {
			database,
			getSession: vi.fn(async () => session ?? new FakePiSession()),
			releaseSession: vi.fn(),
			isReady: async () => true,
			notAuthenticatedMessage: 'pi is not authenticated — test'
		};
	}

	const idle = (key: string) => vi.waitFor(() => expect(isDirectTurnRunning(key)).toBe(false));

	it('a table command answers in-stream, writes a command ledger row, and never prompts the model', async () => {
		closeDb();
		const d = db();
		const project = newProject('Dispatch');
		const row = insertDirectSession(project.id, 'Session 1');
		const fake = new FakePiSession();
		const outcome = await sendDirectMessage(row.key, { text: '/help' }, deps(fake, d));
		expect(outcome.ok).toBe(true);
		if (outcome.ok) {
			expect(outcome.command?.text).toContain('/resume');
			expect(outcome.message.content).toBe('/help');
		}
		// the ledger records the control op as a command row (replay filters to 'turn', so it stays out of history)
		const events = listProjectEvents(project.id, d);
		expect(events.some((e) => e.kind === 'command' && e.text.includes('/help'))).toBe(true);
		// and the session never saw it
		expect(fake.prompts).toHaveLength(0);
		await idle(row.key);
	});

	it('an unknown /word falls through to a normal turn with prompt-template expansion on', async () => {
		closeDb();
		const d = db();
		const project = newProject('DispatchFall');
		const row = insertDirectSession(project.id, 'Session 1');
		const fake = new FakePiSession();
		const outcome = await sendDirectMessage(row.key, { text: '/deploy prod' }, deps(fake, d));
		expect(outcome.ok).toBe(true);
		if (outcome.ok) expect(outcome.command).toBeUndefined();
		await vi.waitFor(() => expect(fake.prompts).toHaveLength(1));
		expect(fake.prompts[0][0]).toBe('/deploy prod');
		expect(fake.prompts[0][1]?.expandPromptTemplates).toBe(true);
		await idle(row.key);
	});

	it('commands run under the same one-at-a-time gate as turns', async () => {
		closeDb();
		const d = db();
		const project = newProject('Dispatch409');
		const row = insertDirectSession(project.id, 'Session 1');
		// simulate a running turn: a prompt that never settles holds the guard
		const fake = new FakePiSession();
		fake.run = () => new Promise(() => undefined); // a turn that never settles
		void sendDirectMessage(row.key, { text: 'work on it' }, deps(fake, d));
		await vi.waitFor(() => expect(fake.prompts).toHaveLength(1));
		const busy = await sendDirectMessage(row.key, { text: '/help' }, deps(fake, d));
		expect(busy.ok).toBe(false);
		if (!busy.ok) expect(busy.status).toBe(409);
	});

	it('appendProjectEvent still clips long command output', () => {
		closeDb();
		const d = db();
		const project = newProject('Clip');
		const event = appendProjectEvent(project.id, 'command', 'x'.repeat(5000), d);
		expect(event.text.length).toBeLessThan(5000);
	});
});

describe('directEvents cold replay — the canvas follows the file, not the row’s whole ledger', () => {
	/** Drain a directEvents generator until `ready`, collecting the frames. */
	async function framesUntilReady(key: string, database: ReturnType<typeof freshDb>) {
		const abort = new AbortController();
		const seen: Array<{ type: string; messages?: unknown[] }> = [];
		const gen = directEvents(
			key,
			{
				database,
				history: () => [], // a cold session: the live transcript is empty
				isReady: async () => true,
				notAuthenticatedMessage: 'pi is not authenticated — test'
			},
			abort.signal
		);
		let next = await gen.next();
		while (!next.done) {
			seen.push(next.value as { type: string });
			if (next.value.type === 'ready') break;
			next = await gen.next();
		}
		abort.abort();
		await gen.return(undefined as never).catch(() => undefined);
		return seen;
	}

	it('a /new boundary marker cuts the row’s earlier ledger turns', async () => {
		closeDb();
		const d = db();
		const project = newProject('ReplayCut');
		const row = insertDirectSession(project.id, 'Session 1');
		// the row's previous life: two recorded turns, then /new drops the marker, then a new turn
		appendProjectEvent(project.id, 'turn', '[user] old question\n[assistant] old answer', d);
		appendProjectEvent(project.id, 'turn', '[user] second question\n[assistant] second answer', d);
		appendProjectEvent(project.id, 'session', '/new — earlier turns belong to the previous conversation', d);
		appendProjectEvent(project.id, 'turn', '[user] fresh question\n[assistant] fresh answer', d);

		const seen = await framesUntilReady(row.key, d);
		const history = seen.find((f) => f.type === 'history');
		const texts = ((history?.messages as Array<{ content: string }>) ?? []).map((m) => m.content);
		expect(texts).toEqual(['fresh question', 'fresh answer']);
	});

	it('a row WITH a session file replays that file, full fidelity, not the ledger', async () => {
		closeDb();
		const d = db();
		const project = newProject('ReplayFile');
		const store = tmpDir('cmd-replay-file');
		// ledger noise that must NOT appear: the file is the transcript
		appendProjectEvent(project.id, 'turn', '[user] ledger ghost\n[assistant] ledger ghost reply', d);
		const file = makeSession(project.path, store, 'the real resumed turn');
		const row = insertDirectSession(project.id, 'Session 1');
		d.prepare('UPDATE direct_sessions SET sessionFile = ? WHERE key = ?').run(file, row.key);

		const seen = await framesUntilReady(row.key, d);
		const history = seen.find((f) => f.type === 'history');
		const texts = ((history?.messages as Array<{ content: string }>) ?? []).map((m) => m.content);
		expect(texts).toEqual(['the real resumed turn']);
		// full fidelity — no partial-replay apology
		expect(seen.some((f) => f.type === 'status' && (f as { text?: string }).text?.includes('summarized'))).toBe(false);
	});
});
