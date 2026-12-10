import type { DatabaseSync, SQLOutputValue } from 'node:sqlite';
import path from 'node:path';
import { SessionManager, type SessionInfo } from '@earendil-works/pi-coding-agent';

// ——— The shared pi session store, read back into the app (2026-12-10 spec §4) ———
// Direct sessions now live in pi's NATIVE per-cwd store (`~/.pi/agent/sessions/--<encoded cwd>--/`),
// deliberately shared with terminal pi clients. This module is the app's read side: the same files
// a pi terminal's /resume lists, joined with the app's own rows so each session knows where it
// came from — a monster.work direct session ('app'), a done item's forked hand-off ('handoff'),
// or a session a pi terminal created ('terminal'). Writing stays in pi.ts/direct.ts; this file
// only reads, so the store can never be corrupted from here.

export type SessionSource = 'app' | 'handoff' | 'terminal';

/** One turn of a stored conversation, as the workbench canvas renders it. */
export interface StoredTurn {
	role: 'user' | 'assistant';
	text: string;
	timestamp: string;
}

/**
 * A closed session's transcript, read straight from its pi JSONL — the file IS the transcript,
 * so a cold direct session (a /resume pick, a restart) replays the real conversation instead of
 * the ledger's turn summaries. Read-only: the manager reads entries and is dropped.
 */
export function readSessionTranscript(file: string): StoredTurn[] {
	try {
		const entries = SessionManager.open(file).getEntries() as Array<{
			type?: string;
			timestamp?: string;
			message?: { role?: string; content?: unknown };
		}>;
		const out: StoredTurn[] = [];
		for (const e of entries) {
			if (e.type !== 'message' || !e.message) continue;
			const role = e.message.role;
			if (role !== 'user' && role !== 'assistant') continue;
			const content = e.message.content;
			const text = (
				typeof content === 'string'
					? content
					: Array.isArray(content)
						? content
								.filter((b) => !!b && typeof b === 'object' && (b as { type?: string }).type === 'text')
								.map((b) => String((b as { text?: string }).text ?? ''))
								.join('')
						: ''
			).trim();
			if (!text) continue;
			out.push({ role, text, timestamp: typeof e.timestamp === 'string' ? e.timestamp : new Date().toISOString() });
		}
		return out;
	} catch {
		return []; // an unreadable file replays nothing; the ledger fallback still has the turns
	}
}

export interface AppSessionInfo {
	path: string;
	id: string;
	/** The display name a /rename or hand-off wrote, as the terminal picker shows it. */
	name: string | null;
	created: string;
	modified: string;
	messageCount: number;
	firstMessage: string;
	source: SessionSource;
	/** The direct_sessions key when the app owns the session, else null. */
	sessionKey: string | null;
	/** Modified within the last two minutes — the "someone is in here" hint. */
	recentlyActive: boolean;
}

type Row = Record<string, SQLOutputValue>;

const RECENT_MS = 2 * 60_000;

/** Path equality that survives Windows casing and separator drift. */
function samePath(a: string, b: string): boolean {
	const norm = (p: string) => {
		const resolved = path.resolve(p);
		return process.platform === 'win32' ? resolved.toLowerCase() : resolved;
	};
	return norm(a) === norm(b);
}

/**
 * Every session pi's own discovery lists for a project folder — the exact listing a pi terminal's
 * `/resume` (Current Folder) shows. The optional sessionDir overrides storage for tests; in
 * production it is omitted and pi computes the native per-cwd store itself.
 */
export async function listProjectSessions(projectPath: string, sessionDir?: string): Promise<SessionInfo[]> {
	return sessionDir ? SessionManager.list(projectPath, sessionDir) : SessionManager.list(projectPath);
}

/**
 * The project's shared-store sessions, labeled: joined with `direct_sessions` (source 'app', the
 * row's key) and `work_items.handoffSessionFile` (source 'handoff'); anything else was created by
 * a pi terminal (source 'terminal'). Hidden projects (the demo) list nothing, like every surface.
 */
export async function listForApp(
	projectId: number,
	database: DatabaseSync,
	sessionDir?: string
): Promise<AppSessionInfo[]> {
	const project = database.prepare('SELECT path, hidden FROM projects WHERE id = ?').get(projectId) as Row | undefined;
	if (!project || Number(project.hidden) === 1) return [];
	const projectPath = String(project.path);

	const rows = database
		.prepare('SELECT key, sessionFile FROM direct_sessions WHERE projectId = ?')
		.all(projectId) as Row[];
	const appByFile = new Map<string, string>();
	for (const r of rows) {
		if (r.sessionFile === null) continue;
		appByFile.set(String(r.sessionFile), String(r.key));
	}

	const handoffs = database
		.prepare('SELECT handoffSessionFile FROM work_items WHERE handoffSessionFile IS NOT NULL')
		.all() as Row[];
	const handoffFiles = new Set(handoffs.map((r) => String(r.handoffSessionFile)));

	const now = Date.now();
	const sessions = await listProjectSessions(projectPath, sessionDir);
	return sessions.map((info) => {
		const key = [...appByFile.entries()].find(([file]) => samePath(file, info.path))?.[1] ?? null;
		const source: SessionSource = key ? 'app' : 'terminal';
		const isHandoff = !key && [...handoffFiles].some((f) => samePath(f, info.path));
		return {
			path: info.path,
			id: info.id,
			name: info.name ?? null,
			created: info.created.toISOString(),
			modified: info.modified.toISOString(),
			messageCount: info.messageCount,
			firstMessage: info.firstMessage,
			source: isHandoff ? 'handoff' : source,
			sessionKey: key,
			recentlyActive: now - info.modified.getTime() < RECENT_MS
		};
	});
}
