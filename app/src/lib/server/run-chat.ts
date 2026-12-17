import { SessionManager } from '@earendil-works/pi-coding-agent';
import type { DatabaseSync } from 'node:sqlite';
import { db } from '$lib/server/db';
import { getRun } from '$lib/server/workitems';
import { findRegisteredProject } from '$lib/server/projects';
import { getDirectAccess } from '$lib/server/access';
import { insertDirectSession, listDirectSessions, setDirectSessionFile } from '$lib/server/direct';
import { readSession } from './session';
import { extractPiSessions, findSessionFile, pickPiSession, piRunSessionRef, resolvePiRunSessionFile } from './session-terminal';

// ——— Open a run's session for chat (POST /api/runs/[id]/chat) ———
// zeroshot launches its pi workers with `--no-session` (the adapter's contract), so a run's
// conversation exists only in zeroshot's ledger — there is no worker session file to fork. The
// chat surface therefore SEEDS a fresh app-owned session: a real pi session file in the project
// folder whose first user message carries the run's full transcript, then hands it to the
// direct-session wire. The chat shows the whole history and continues it; the worker's record
// stays read-only in the ledger. When a future zeroshot persists worker sessions, a real file
// forks instead (forkFrom) — both paths end in the same direct-session row.

export type ForkFn = (
	source: string,
	projectPath: string
) => { getSessionFile(): string | null; appendSessionInfo(text: string): void };

export type SeedFn = (projectPath: string, seedText: string) => { getSessionFile(): string | null };

export type RunChatResponse =
	| { status: 201; body: { key: string; title: string; sessionFile: string; seeded: boolean } }
	| { status: 400 | 403 | 404 | 409; body: { error: string } };

/** The seed cap: a monster run's transcript must not become the model's whole context. */
export const SEED_MAX = 40_000;

/** The chat page reads one row by key to title itself. */
export function directSessionInfo(
	key: string,
	database: DatabaseSync = db()
): { status: 200; body: { session: { key: string; title: string; sessionFile: string | null } } } | { status: 404; body: { error: string } } {
	const row = database.prepare('SELECT key, title, sessionFile FROM direct_sessions WHERE key = ?').get(key) as
		| { key: string; title: string; sessionFile: string | null }
		| undefined;
	if (!row) return { status: 404, body: { error: 'no such session' } };
	return {
		status: 200,
		body: { session: { key: row.key, title: String(row.title), sessionFile: row.sessionFile === null ? null : String(row.sessionFile) } }
	};
}

/** The run's transcript as one text block — what the worker and its validators actually said. */
export function seedFromLedger(runId: string, zeroshotDir?: string): string | null {
	const transcript = readSession(runId, zeroshotDir ? { zeroshotDir } : {});
	if (!transcript || transcript.messages.length === 0) return null;
	const body = transcript.messages
		.map((m) => {
			const text = m.text.startsWith(`${m.sender}: `) ? m.text.slice(m.sender.length + 2) : m.text; // ledger lines often carry their own prefix
			return m.kind === 'tool' ? `[${m.sender}] ${text}` : `${m.sender}: ${text}`;
		})
		.join('\n\n');
	const capped = body.length > SEED_MAX ? `${body.slice(0, SEED_MAX)}\n\n[transcript truncated at ${SEED_MAX} characters]` : body;
	return `This session continues a zeroshot run. The run's full transcript follows — the work it did, what it said, and how it settled. Continue from where it left off; the person's messages below are new instructions for the same project.\n\n===== RUN TRANSCRIPT =====\n\n${capped}\n\n===== END OF RUN TRANSCRIPT =====`;
}

export function runChatResponse(
	runRowId: number,
	database: DatabaseSync = db(),
	opts: { zeroshotDir?: string; piAgentDir?: string; forkFn?: ForkFn; seedFn?: SeedFn } = {}
): RunChatResponse {
	if (!Number.isInteger(runRowId) || runRowId < 1) return { status: 404, body: { error: 'no such run' } };
	const run = getRun(runRowId, database);
	if (!run) return { status: 404, body: { error: 'no such run' } };
	// A pi-engine run resolves its session from the receipt (the transcript IS the receipt);
	// zeroshot runs resolve it from the ledger below. A run with neither has no engine record.
	const piRef = piRunSessionRef(run);
	if (!piRef && !run.runId) {
		return { status: 409, body: { error: 'this run never reached the engine (no zeroshot run id)' } };
	}

	const meta = database
		.prepare('SELECT w.targetProject AS tp, w.title AS title FROM runs r JOIN work_items w ON w.id = r.workItemId WHERE r.id = ?')
		.get(runRowId) as { tp: unknown; title: unknown } | undefined;
	const target = meta && typeof meta.tp === 'string' ? meta.tp : null;
	const itemTitle = meta && typeof meta.title === 'string' && meta.title ? meta.title : `run #${runRowId}`;
	const project = target ? findRegisteredProject(target, database) : null;
	if (!project) {
		return { status: 409, body: { error: `the run's project is not registered (${target ?? 'no target'}) — register it at /projects to chat` } };
	}

	if (getDirectAccess(database) === 'off') {
		return {
			status: 403,
			body: { error: 'direct mode is off — the session chat is the direct-session surface; enable it in Settings → Runtime' }
		};
	}

	const title = `Run #${runRowId} — ${itemTitle}`.slice(0, 120);
	const existing = listDirectSessions(project.id, database).find((r) => r.title === title && r.sessionFile);
	if (existing) {
		return { status: 201, body: { key: existing.key, title: existing.title, sessionFile: existing.sessionFile!, seeded: false } };
	}

	// A pi-engine run FORKS the worker's real session file — the run owned its session, so the
	// chat continues the actual transcript (no seeding, nothing re-read from a ledger).
	let file: string | null = null;
	let seeded: boolean;
	if (piRef) {
		const source = resolvePiRunSessionFile(piRef, opts.piAgentDir ? { piAgentDir: opts.piAgentDir } : {});
		if (!source) {
			return { status: 409, body: { error: 'the run\u2019s pi session file is gone — the transcript cannot be forked for chat' } };
		}
		const fork = opts.forkFn ? opts.forkFn(source, project.path) : SessionManager.forkFrom(source, project.path);
		file = fork.getSessionFile() ?? null;
		try {
			fork.appendSessionInfo(`monster.work run #${runRowId} — ${itemTitle}`);
		} catch {
			/* naming the fork is cosmetic */
		}
		seeded = false;
	} else {
		// A zeroshot worker file (a future zeroshot that persists sessions) forks; the ledger seeds
		// the sessionless workers of today.
		const zeroshotRunId = run.runId as string;
		const ref = pickPiSession(extractPiSessions(zeroshotRunId, opts.zeroshotDir ? { zeroshotDir: opts.zeroshotDir } : {}));
		const workerFile = ref ? findSessionFile(ref.id, opts.piAgentDir ? { piAgentDir: opts.piAgentDir } : {}) : null;
		if (workerFile) {
			const source = workerFile as string;
			const fork = opts.forkFn ? opts.forkFn(source, project.path) : SessionManager.forkFrom(source, project.path);
			file = fork.getSessionFile() ?? null;
			try {
				fork.appendSessionInfo(`monster.work run #${runRowId} — ${itemTitle}`);
			} catch {
				/* naming the fork is cosmetic */
			}
			seeded = false;
		} else {
			const seed = seedFromLedger(zeroshotRunId, opts.zeroshotDir);
			if (!seed) return { status: 409, body: { error: 'the run ledger carries no transcript to seed the chat with' } };
			const manager = opts.seedFn
				? opts.seedFn(project.path, seed)
				: (() => {
						const m = SessionManager.create(project.path);
						m.appendSessionInfo(`monster.work run #${runRowId} — ${itemTitle}`);
						m.appendMessage({ role: 'user', content: seed, timestamp: new Date().toISOString() } as never);
						return m;
					})();
			file = manager.getSessionFile() ?? null;
			seeded = true;
		}
	}
	if (!file) return { status: 400, body: { error: 'the session could not be created for chat' } };

	const row = insertDirectSession(project.id, title, database);
	setDirectSessionFile(row.key, file, database);
	return { status: 201, body: { key: row.key, title, sessionFile: file, seeded } };
}
