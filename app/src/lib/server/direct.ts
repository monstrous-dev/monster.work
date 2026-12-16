import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { DatabaseSync, SQLOutputValue } from 'node:sqlite';
import { SessionManager, type AgentSession } from '@earendil-works/pi-coding-agent';
import { db } from '$lib/server/db';
import { getDirectAccess } from '$lib/server/access';
import { ChatError, ChatMessageInput, EventQueue, runTurn, sseResponse, type PiSessionLike } from '$lib/server/chat';
import { expandAttachments, promptWithAttachments, type ExpandedAttachments } from '$lib/server/attachments';
import { handleDirectCommand } from '$lib/server/direct-commands';
import { env } from '$lib/server/env';
import { createDirectSession } from '$lib/server/pi';
import { readSessionTranscript } from '$lib/server/session-store';
import { describeZodIssues } from '$lib/server/validation';
import { PI_NOT_AUTHENTICATED, type ChatEvent, type ChatMessage, type ChatRole } from '$lib/types';

// ——— Direct sessions (the workbench spec §5): named pi coding-agent sessions per project ———
// The direct | managed workbench's other brain. A direct session lives IN the project folder
// with full read/edit/bash tools (armed per project, restricted by direct-mode access) and is
// steered per message. Same three-part split as home.ts, three differences:
//   · fan-out is per session key (a project may hold many named sessions at once);
//   · the ledger records the work: every turn and every tool call lands in project_events
//     (the person's answer to "should direct activity be in the ledger" was yes);
//   · the transcript for a LIVE session comes from the pi session itself; for a cold one, the
//     recorded project_events turn rows replay (marked partial — good enough to re-enter).

type Row = Record<string, SQLOutputValue>;

const num = (v: SQLOutputValue | undefined): number => Number(v);
const str = (v: SQLOutputValue | undefined): string => String(v ?? '');

/** Cap for one recorded event's text (a turn keeps both sides; a tool call, its one detail line). */
export const DIRECT_EVENT_TEXT_MAX = 4000;

const clip = (text: string, max = DIRECT_EVENT_TEXT_MAX): string =>
	text.length <= max ? text : `${text.slice(0, max - 1)}…`;

// ——— direct_sessions rows ———

export interface DirectSessionRow {
	id: number;
	projectId: number;
	key: string;
	title: string;
	sessionFile: string | null;
	armedAt: string | null;
	createdAt: string;
	lastUsedAt: string;
}

function toSessionRow(r: Row): DirectSessionRow {
	return {
		id: num(r.id),
		projectId: num(r.projectId),
		key: str(r.key),
		title: str(r.title),
		sessionFile: r.sessionFile === null ? null : str(r.sessionFile),
		armedAt: r.armedAt === null ? null : str(r.armedAt),
		createdAt: str(r.createdAt),
		lastUsedAt: str(r.lastUsedAt)
	};
}

export function listDirectSessions(projectId: number, database: DatabaseSync = db()): DirectSessionRow[] {
	// a hidden (demo) or unregistered project keeps its sessions but the surface is gone
	return database
		.prepare(
			`SELECT ds.* FROM direct_sessions ds JOIN projects p ON p.id = ds.projectId
		 WHERE ds.projectId = ? AND p.hidden = 0 AND p.unregisteredAt IS NULL ORDER BY ds.lastUsedAt DESC, ds.id DESC`
		)
		.all(projectId)
		.map(toSessionRow);
}

export function getDirectSessionRow(key: string, database: DatabaseSync = db()): DirectSessionRow | null {
	const r = database.prepare('SELECT * FROM direct_sessions WHERE key = ?').get(key) as Row | undefined;
	return r ? toSessionRow(r) : null;
}

export function insertDirectSession(
	projectId: number,
	title?: string,
	database: DatabaseSync = db()
): DirectSessionRow {
	const now = new Date().toISOString();
	const count = num(
		(database.prepare('SELECT COUNT(*) AS n FROM direct_sessions WHERE projectId = ?').get(projectId) as Row).n
	);
	const r = database
		.prepare(
			`INSERT INTO direct_sessions (projectId, key, title, sessionFile, armedAt, createdAt, lastUsedAt)
		 VALUES (?, ?, ?, NULL, ?, ?, ?)`
		)
		.run(projectId, randomUUID().replaceAll('-', ''), title?.trim() || `Session ${count + 1}`, now, now, now);
	const row = database.prepare('SELECT * FROM direct_sessions WHERE id = ?').get(Number(r.lastInsertRowid)) as Row;
	return toSessionRow(row);
}

export function renameDirectSession(
	key: string,
	title: string,
	database: DatabaseSync = db()
): DirectSessionRow | null {
	const clean = title.trim();
	if (!clean || clean.length > 120) throw new ChatError(400, 'a session title is 1–120 characters');
	database.prepare('UPDATE direct_sessions SET title = ? WHERE key = ?').run(clean, key);
	return getDirectSessionRow(key, database);
}

export function deleteDirectSessionRow(key: string, database: DatabaseSync = db()): boolean {
	const row = getDirectSessionRow(key, database);
	const r = database.prepare('DELETE FROM direct_sessions WHERE key = ?').run(key);
	if (Number(r.changes) === 0) return false;
	// The session file is monster.work's own (now inside pi's native store): deleting the row
	// deletes the transcript with it. A missing file is fine — a fresh row never turned.
	releaseDirectSession(key);
	lastKnownWrite.delete(key);
	if (row?.sessionFile) {
		try {
			fs.rmSync(row.sessionFile, { force: true });
		} catch {
			/* a file locked by another process is dropped; the row is gone either way */
		}
	}
	return true;
}

function touchDirectSession(key: string, database: DatabaseSync): void {
	database.prepare('UPDATE direct_sessions SET lastUsedAt = ? WHERE key = ?').run(new Date().toISOString(), key);
}

export function setDirectSessionFile(key: string, file: string, database: DatabaseSync): void {
	database.prepare('UPDATE direct_sessions SET sessionFile = ? WHERE key = ?').run(file, key);
}

// ——— one-time migration: legacy direct-sessions files into pi's native store ———

const MIGRATION_KEY = 'direct_session_migration';

/** Last-modified time of a file, 0 when it does not exist (yet) — the one-writer heartbeat reads it. */
function statMtime(file: string): number {
	try {
		return fs.statSync(file).mtimeMs;
	} catch {
		return 0;
	}
}

/**
 * Copy every legacy direct-session file (`~/.monster.work/direct-sessions`) into pi's native
 * per-cwd store for its project, via forkFrom — pi rewrites the header, the row is re-pointed,
 * and the fork is named `monster.work — <title>` so the terminal picker shows the origin.
 * Copy, never move: the legacy dir is left untouched for cheap rollback. Runs once, on boot;
 * a project that no longer resolves is skipped and its file stays where it is.
 */
export function migrateDirectSessionFiles(
	home: string = env.home,
	database: DatabaseSync = db(),
	/** Test seam: where forks land. Omitted = pi's native per-cwd store. */
	sessionDirFor?: (projectPath: string) => string
): number {
	const done = database.prepare('SELECT value FROM settings WHERE key = ?').get(MIGRATION_KEY) as
		{ value: string } | undefined;
	if (done) return 0;
	const legacyDir = path.join(home, 'direct-sessions');
	let migrated = 0;
	for (const row of (database.prepare('SELECT * FROM direct_sessions').all() as Row[]).map(toSessionRow)) {
		if (!row.sessionFile || !row.sessionFile.startsWith(legacyDir + path.sep)) continue;
		const projectPath = getProjectPath(row.projectId, database);
		if (!projectPath) continue;
		try {
			const fork = sessionDirFor
				? SessionManager.forkFrom(row.sessionFile, projectPath, sessionDirFor(projectPath))
				: SessionManager.forkFrom(row.sessionFile, projectPath);
			const file = fork.getSessionFile();
			if (!file) continue;
			fork.appendSessionInfo(`monster.work — ${row.title}`);
			setDirectSessionFile(row.key, file, database);
			migrated++;
		} catch (e) {
			console.warn(`[monster.work] session migration skipped for "${row.title}":`, e instanceof Error ? e.message : e);
		}
	}
	database
		.prepare(
			`INSERT INTO settings (key, value) VALUES (?, ?)
		 ON CONFLICT(key) DO UPDATE SET value = excluded.value`
		)
		.run(MIGRATION_KEY, 'v1');
	return migrated;
}

// ——— project_events rows: the direct work's ledger ———

export type ProjectEventKind = 'turn' | 'tool' | 'server' | 'session' | 'command';

export interface ProjectEvent {
	id: number;
	projectId: number;
	kind: ProjectEventKind;
	text: string;
	createdAt: string;
}

export function appendProjectEvent(
	projectId: number,
	kind: ProjectEventKind,
	text: string,
	database: DatabaseSync = db()
): ProjectEvent {
	const createdAt = new Date().toISOString();
	const r = database
		.prepare('INSERT INTO project_events (projectId, kind, text, createdAt) VALUES (?, ?, ?, ?)')
		.run(projectId, kind, clip(text), createdAt);
	const row = database.prepare('SELECT * FROM project_events WHERE id = ?').get(Number(r.lastInsertRowid)) as Row;
	return toProjectEvent(row);
}

function toProjectEvent(r: Row): ProjectEvent {
	return {
		id: num(r.id),
		projectId: num(r.projectId),
		kind: str(r.kind) as ProjectEventKind,
		text: str(r.text),
		createdAt: str(r.createdAt)
	};
}

export function listProjectEvents(projectId: number, database: DatabaseSync = db(), limit = 100): ProjectEvent[] {
	return database
		.prepare('SELECT * FROM project_events WHERE projectId = ? ORDER BY id DESC LIMIT ?')
		.all(projectId, limit)
		.map(toProjectEvent)
		.reverse();
}

/** The project row a direct session works in — the path is the session's cwd. */
function getProjectPath(projectId: number, database: DatabaseSync): string | null {
	const r = database.prepare('SELECT path FROM projects WHERE id = ?').get(projectId) as Row | undefined;
	return r ? str(r.path) : null;
}

// ——— fan-out: per session key, exactly like home.ts but keyed ———

type Listener = (event: ChatEvent) => void;
const listeners = new Map<string, Set<Listener>>();
const running = new Set<string>();

function subscribe(key: string, listener: Listener): () => void {
	let set = listeners.get(key);
	if (!set) {
		set = new Set();
		listeners.set(key, set);
	}
	set.add(listener);
	return () => {
		const s = listeners.get(key);
		if (s) {
			s.delete(listener);
			if (s.size === 0) listeners.delete(key);
		}
	};
}

function publish(key: string, event: ChatEvent): void {
	for (const listener of listeners.get(key) ?? []) listener(event);
}

export function isDirectTurnRunning(key: string): boolean {
	return running.has(key);
}

export function directStreamCount(key: string): number {
	return listeners.get(key)?.size ?? 0;
}

// ——— live sessions: one AgentSession per session key, held open while the app runs ———

interface LiveSession {
	session: AgentSession;
	/** The session file path — recorded on first turn so the row can resume after a restart. */
	file: string | null;
}

const live = new Map<string, LiveSession>();

/**
 * The app's last-known write time per session key — the one-writer heartbeat (spec §5). Sessions
 * are held only for the length of a turn, so every acquire opens the file fresh; this map is what
 * makes an EXTERNAL write (a pi terminal resuming the same file) visible: mtime past the baseline
 * means someone else wrote here, and the recent window warns instead of silently branching.
 */
const lastKnownWrite = new Map<string, number>();

const RECENT_EXTERNAL_MS = 2 * 60_000;

function noteAppWrite(key: string, file: string | null): void {
	if (!file) return;
	const mtime = statMtime(file);
	if (mtime > 0) lastKnownWrite.set(key, mtime);
}

/**
 * Open (or reuse) the pi session for a direct session row. The first turn of a fresh session
 * records the session file on the row — that is what a later restart resumes.
 */
export async function acquireDirectSession(
	row: DirectSessionRow,
	access: 'full' | 'files',
	home: string = env.home,
	database: DatabaseSync = db()
): Promise<AgentSession> {
	const cached = live.get(row.key);
	if (cached) {
		// Held only mid-turn (the 409 gate keeps others out) — reuse it.
		return cached.session;
	}
	const projectPath = getProjectPath(row.projectId, database);
	if (!projectPath) throw new ChatError(404, 'the project for this session no longer exists');
	const hidden = database.prepare('SELECT hidden FROM projects WHERE id = ?').get(row.projectId) as
		{ hidden: number } | undefined;
	if (hidden && Number(hidden.hidden) === 1) {
		throw new ChatError(403, 'the demo project is hidden — show it again in Settings → Demo');
	}
	// One-writer rule: the file moved past what the app last wrote — someone resumed it elsewhere
	// (a pi terminal). The fresh open below picks those turns up (SessionManager.open re-reads);
	// the recent window says so out loud instead of silently continuing from two histories.
	const known = lastKnownWrite.get(row.key);
	if (row.sessionFile && known !== undefined && statMtime(row.sessionFile) > known) {
		if (Date.now() - statMtime(row.sessionFile) < RECENT_EXTERNAL_MS) {
			publish(row.key, {
				type: 'status',
				text: 'reopened — the session file changed on disk (continued elsewhere?)'
			});
		}
		lastKnownWrite.delete(row.key);
	}
	const { session, manager } = await createDirectSession(projectPath, row.sessionFile, access, home);
	const file = manager.getSessionFile() || row.sessionFile;
	live.set(row.key, { session, file });
	if (file && !row.sessionFile) setDirectSessionFile(row.key, file, database);
	return session;
}

/** Abort the session's running turn (the one way to end a runaway edit/run). */
export async function abortDirectTurn(key: string): Promise<boolean> {
	const cached = live.get(key);
	if (!cached) return false;
	await cached.session.abort();
	return true;
}

/** Drop the cached session (idle disposal, shutdown) — the session file keeps the context. */
export function releaseDirectSession(key: string): void {
	const cached = live.get(key);
	if (!cached) return;
	live.delete(key);
	try {
		cached.session.dispose();
	} catch {
		/* a session that refuses to let go is dropped with the map anyway */
	}
}

/** Shutdown hook: dispose every live direct session. */
export function disposeDirectSessions(): number {
	const n = live.size;
	for (const key of [...live.keys()]) releaseDirectSession(key);
	return n;
}

/**
 * The live session's transcript, as chat history: user and assistant text only (tool calls are
 * already recorded as project_events). Null when the session is not live — the caller falls
 * back to the recorded turn rows.
 */
export function directSessionHistory(key: string): ChatMessage[] | null {
	const cached = live.get(key);
	if (!cached) return null;
	const out: ChatMessage[] = [];
	let id = 1;
	for (const m of cached.session.messages) {
		if (m.role !== 'user' && m.role !== 'assistant') continue;
		const parts = Array.isArray(m.content) ? m.content : [{ type: 'text' as const, text: m.content }];
		const text = parts
			.filter((c) => (c as { type: string }).type === 'text')
			.map((c) => (c as { text: string }).text)
			.join('')
			.trim();
		if (!text) continue;
		out.push({
			id: id++,
			workItemId: null,
			role: m.role as ChatRole,
			content: text,
			createdAt: new Date((m as { timestamp?: number }).timestamp ?? Date.now()).toISOString()
		});
	}
	return out;
}

// ——— sending + turns ———

export interface DirectDeps {
	database?: DatabaseSync;
	/** The row's session, created or reused; throws ChatError when pi has no credentials. */
	getSession: (row: DirectSessionRow) => Promise<PiSessionLike>;
	/** The same session, typed rich — pi's /commands (/model /compact /thinking) need the SDK surface. */
	getFullSession?: (row: DirectSessionRow) => Promise<AgentSession>;
	releaseSession: (key: string) => void;
	isReady: () => Promise<boolean>;
	notAuthenticatedMessage: string;
	/** Defaults to full — the routes pass the real setting. */
	access?: 'full' | 'files';
}

export type DirectSendOutcome =
	| { ok: true; message: ChatMessage; command?: { text: string; switched?: boolean } }
	| { ok: false; status: number; error: string; code?: string };

/**
 * Build the command context from the registry's own pieces and run pi's /command table.
 * Null = not a table command (falls through to a normal turn, prompt templates expanded).
 */
async function dispatchDirectCommand(
	key: string,
	row: DirectSessionRow,
	text: string,
	deps: DirectDeps,
	database: DatabaseSync
): Promise<{ text: string; switched?: boolean } | null> {
	const projectPath = getProjectPath(row.projectId, database);
	if (!projectPath) return null;
	return handleDirectCommand(text, {
		row,
		projectPath,
		home: env.home,
		database,
		getSession: async () => {
			const held = live.get(key)?.session;
			if (held) return held;
			if (deps.getFullSession) return deps.getFullSession(row);
			return (await deps.getSession(row)) as AgentSession;
		},
		release: () => releaseDirectSession(key),
		setRowFile: (file) => {
			if (file) {
				setDirectSessionFile(row.key, file, database);
			} else {
				// /new: the next send materializes a fresh file in the native store.
				database.prepare('UPDATE direct_sessions SET sessionFile = NULL WHERE key = ?').run(row.key);
			}
			lastKnownWrite.delete(key);
		},
		ledgerEvent: (kind, marker) => appendProjectEvent(row.projectId, kind, marker, database),
		sessionDir: undefined
	});
}
/** One message into one named session: validate, gate, record, publish, hand the turn off. */
export async function sendDirectMessage(key: string, body: unknown, deps: DirectDeps): Promise<DirectSendOutcome> {
	const parsed = ChatMessageInput.safeParse(body);
	if (!parsed.success) return { ok: false, status: 400, error: describeZodIssues(parsed.error.issues) };
	const database = deps.database ?? db();
	const row = getDirectSessionRow(key, database);
	if (!row) return { ok: false, status: 404, error: 'no such session' };
	const access = getDirectAccess(database);
	if (access === 'off') {
		return { ok: false, status: 403, error: 'direct mode is off — enable it in Settings → Runtime' };
	}
	if (running.has(key)) {
		return { ok: false, status: 409, error: 'this session is still working — wait for it or stop it' };
	}
	running.add(key);
	let handedOff = false;
	try {
		const expanded = expandAttachments(parsed.data, getProjectPath(row.projectId, database) ?? undefined);
		const message: ChatMessage = {
			id: Date.now(),
			workItemId: null,
			role: 'user',
			content: parsed.data.text + (expanded.display ?? ''),
			createdAt: new Date().toISOString()
		};
		publish(key, { type: 'user', message });
		// pi's native /commands (2026-12-10 spec §6): the table has first claim on a leading /, and
		// commands never write to the session file — they are control operations on it. An unknown
		// /word falls through to a normal turn, where prompt-template expansion handles the project's
		// own .pi templates (direct sessions build with promptTemplates: true).
		if (parsed.data.text.trim().startsWith('/')) {
			const command = await dispatchDirectCommand(key, row, parsed.data.text, deps, database);
			if (command) {
				appendProjectEvent(row.projectId, 'command', `${parsed.data.text.trim()} — ${command.text}`, database);
				publish(key, {
					type: 'command',
					command: parsed.data.text.trim().split(/\s+/)[0].toLowerCase(),
					text: command.text,
					switched: command.switched
				});
				publish(key, { type: 'done', aborted: false });
				return { ok: true, message, command };
			}
		}
		if (!(await deps.isReady())) {
			return { ok: false, status: 503, error: deps.notAuthenticatedMessage, code: PI_NOT_AUTHENTICATED };
		}
		handedOff = true;
		touchDirectSession(key, database);
		void runDirectTurn(
			key,
			row,
			promptWithAttachments(parsed.data.text, expanded),
			expanded,
			parsed.data.text + (expanded.display ?? ''),
			deps,
			database
		);
		return { ok: true, message };
	} catch (e) {
		return { ok: false, status: 500, error: e instanceof Error ? e.message : String(e) };
	} finally {
		// handedOff turns delete this in their own finally (after the heartbeat); commands and
		// failed gates never started a turn, so the guard is theirs to clear.
		if (!handedOff) running.delete(key);
	}
}

/** One turn, detached from the request: stream, record to the ledger, publish, release. */
async function runDirectTurn(
	key: string,
	row: DirectSessionRow,
	text: string,
	expanded: ExpandedAttachments,
	/** What the ledger's turn row records for the user side — the words, never the <file> blocks. */
	userDisplay: string,
	deps: DirectDeps,
	database: DatabaseSync
): Promise<void> {
	const emit = (event: ChatEvent) => publish(key, event);
	try {
		let session: PiSessionLike;
		try {
			session = await deps.getSession(row);
		} catch (e) {
			emit({
				type: 'error',
				message: e instanceof Error ? e.message : String(e),
				code: e instanceof ChatError ? e.code : undefined
			});
			emit({ type: 'done', aborted: false });
			return;
		}
		emit({ type: 'status', text: 'working…' });
		// A leading / that survived dispatch is an unknown command — pi expands the project's own
		// prompt templates natively (direct sessions build with promptTemplates: true).
		const turn = runTurn(session, text, { expandPromptTemplates: text.trim().startsWith('/'), images: expanded.images });
		let next = await turn.next();
		let reply = '';
		while (!next.done) {
			const event = next.value;
			// The ledger records the work as it happens (locked decision 2): every finished tool
			// call is one project_event row.
			if (event.type === 'tool' && event.phase === 'end') {
				appendProjectEvent(
					row.projectId,
					'tool',
					`${event.toolName} — ${event.detail ?? (event.ok ? 'ok' : 'failed')}`,
					database
				);
			}
			emit(event);
			next = await turn.next();
		}
		const result = next.value;
		reply = result.text;
		if (result.text || result.error) {
			const content = result.error
				? result.text
					? `${result.text}\n\n⚠ ${result.error}`
					: `⚠ ${result.error}`
				: result.text;
			const message: ChatMessage = {
				id: Date.now() + 1,
				workItemId: null,
				role: 'assistant',
				content,
				createdAt: new Date().toISOString()
			};
			emit({ type: 'assistant', message });
		}
		emit({ type: 'done', aborted: result.aborted });
		// The turn's record: both sides, one row, the session file is the full transcript.
		appendProjectEvent(
			row.projectId,
			'turn',
			`[user] ${userDisplay}\n[assistant] ${reply || (result.error ?? '(no reply)')}`,
			database
		);
	} catch (e) {
		emit({ type: 'error', message: e instanceof Error ? e.message : String(e) });
		emit({ type: 'done', aborted: false });
	} finally {
		// The one-writer heartbeat: the mtime the app leaves behind is the baseline an external
		// write (a pi terminal on the same file) is measured against at the next acquire.
		const held = live.get(key);
		if (held?.file) noteAppWrite(key, held.file);
		running.delete(key);
		deps.releaseSession(key);
	}
}

// ——— replay + live ———

export interface DirectStreamDeps {
	database?: DatabaseSync;
	/** The LIVE session's transcript, read fresh per connection; null rows mean a cold session. */
	history: () => ChatMessage[];
	isReady: () => Promise<boolean>;
	notAuthenticatedMessage: string;
}

/** A recorded turn row → the two history messages it holds (`[user] …\n[assistant] …`). */
function turnRowToMessages(event: ProjectEvent): ChatMessage[] {
	const out: ChatMessage[] = [];
	for (const part of event.text.split('\n[assistant] ')) {
		const isUser = part.startsWith('[user] ');
		const content = isUser ? part.slice('[user] '.length) : part;
		if (!content) continue;
		out.push({
			id: event.id * 10 + (isUser ? 0 : 1),
			workItemId: null,
			role: (isUser ? 'user' : 'assistant') as ChatRole,
			content,
			createdAt: event.createdAt
		});
	}
	return out;
}

/**
 * Everything a connecting stream sees, in order: past turns (live session → its messages;
 * cold session → the recorded turn rows, announced partial), `ready`, then live frames.
 * Subscribes BEFORE reading history, exactly like chat.ts/home.ts.
 */
export async function* directEvents(
	key: string,
	deps: DirectStreamDeps,
	signal?: AbortSignal
): AsyncGenerator<ChatEvent> {
	const database = deps.database ?? db();
	const queue = new EventQueue<ChatEvent>();
	const unsubscribe = subscribe(key, (event) => queue.push(event));
	const onAbort = () => queue.close();
	signal?.addEventListener('abort', onAbort, { once: true });
	try {
		let messages = deps.history();
		let partial = false;
		if (messages.length === 0) {
			const row = getDirectSessionRow(key, database);
			if (row?.sessionFile) {
				// The session file IS the transcript (spec §5): a cold /resume pick or a restart
				// replays the real conversation, full fidelity — not the ledger's summaries.
				messages = readSessionTranscript(row.sessionFile).map((t, i) => ({
					id: i + 1,
					workItemId: null,
					role: t.role as ChatRole,
					content: t.text,
					createdAt: t.timestamp
				}));
			} else if (row) {
				// A row without a session file is either brand new or /new'ed: its ledger turns up
				// to the last 'session' boundary marker belong to a previous conversation — cut there
				// (the /new marker), so the canvas is instantly the fresh conversation.
				const allEvents = listProjectEvents(row.projectId, database);
				const boundaryId = [...allEvents].reverse().find((e) => e.kind === 'session')?.id ?? 0;
				messages = allEvents
					.filter((event) => event.kind === 'turn' && event.id > boundaryId)
					.flatMap(turnRowToMessages);
				partial = messages.length > 0;
			}
		}
		yield { type: 'history', messages };
		const seen = new Set(messages.map((m) => m.id));
		const buffered = queue.drain().filter((event) => {
			const id = event.type === 'user' || event.type === 'assistant' ? event.message.id : null;
			return id === null || !seen.has(id);
		});
		if (partial)
			yield {
				type: 'status',
				text: 'older turns are summarized from the ledger — the full transcript lives in the session file'
			};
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

/** A streaming response over the direct events (same wire as every other stream). */
export function directSseResponse(events: AsyncGenerator<ChatEvent>, opts: { abort: AbortController }): Response {
	return sseResponse(events, opts);
}

export { ChatError };
