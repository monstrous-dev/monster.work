import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync, type SQLOutputValue } from 'node:sqlite';
import { db } from '$lib/server/db';
import { getRun } from '$lib/server/workitems';
import type { RunSummary } from '$lib/types';

// ——— Open a run's session in a terminal (POST /api/runs/[id]/terminal) ———
// The /session page shows a run's transcript inside the app; a terminal shows the session
// ITSELF: `pi --session <file>` in the project folder resumes the worker's real pi session —
// the same one that ran, or is still running — so a person can read it live and take the wheel
// by hand. The session id comes from zeroshot's per-run message ledger (~/.zeroshot/<runId>.db):
// its raw pi events carry "type":"session" lines with the worker's pi session id, and the
// session file lives in pi's per-folder store at ~/.pi/agent/sessions/<munged-cwd>/<...id>.jsonl.
// Read-only on the ledger, one detached spawn, no model call — the same trust the FolderPicker
// endpoint already carries (a loopback server on the operator's own machine).

type Row = Record<string, SQLOutputValue>;

export interface PiSessionRef {
	/** The pi session id from the ledger's raw "type":"session" event. */
	id: string;
	/** Which cluster agent owned it (the worker's is the one a person wants). */
	sender: string;
	at: number;
}

export type OpenTerminalResponse =
	| { status: 200; body: { sessionId: string; sessionFile: string | null; launcher: string } }
	| { status: 400 | 404 | 409; body: { error: string } };

const isFile = (p: string): boolean => {
	try {
		return fs.statSync(p).isFile();
	} catch {
		return false;
	}
};

/** One raw pi event line → a session ref, or null. Tolerates both the ledger's wrapped form and bare lines. */
function sessionRefFromLine(line: string, sender: string, at = 0): PiSessionRef | null {
	if (!line.includes('"session"')) return null;
	try {
		const parsed = JSON.parse(line) as { type?: string; id?: string };
		if (parsed?.type === 'session' && typeof parsed.id === 'string' && parsed.id.length > 0) {
			return { id: parsed.id, sender, at };
		}
	} catch {
		/* a noisy line is not a session line */
	}
	return null;
}

/** One ledger row → a session ref, or null. content_data wraps the raw pi line: {"type":"json","line":"…"} */
function sessionRefFromRow(contentData: SQLOutputValue | undefined, sender: string, at: number): PiSessionRef | null {
	if (typeof contentData !== 'string') return null;
	try {
		const outer = JSON.parse(contentData) as { line?: unknown };
		if (typeof outer?.line !== 'string') return null;
		return sessionRefFromLine(outer.line, sender, at);
	} catch {
		return null;
	}
}

/**
 * Every pi session the run's ledger records, in order. The ledger first; when it is gone,
 * the plain-text .log artifact carries the same raw lines. Best-effort: an unreadable ledger
 * answers [] and the caller says so honestly.
 */
export function extractPiSessions(runId: string, opts: { zeroshotDir?: string } = {}): PiSessionRef[] {
	if (!/^[^/\\]+$/.test(runId) || runId.includes('..')) return [];
	const dir = opts.zeroshotDir ?? path.join(os.homedir(), '.zeroshot');
	const refs: PiSessionRef[] = [];

	const ledgerPath = path.join(dir, `${runId}.db`);
	if (isFile(ledgerPath)) {
		try {
			const d = new DatabaseSync(ledgerPath, { readOnly: true });
			try {
				const rows = d
					.prepare('SELECT timestamp, sender, content_data FROM messages ORDER BY timestamp, rowid')
					.all() as unknown as { timestamp: number; sender: string; content_data: SQLOutputValue }[];
				for (const row of rows) {
					const ref = sessionRefFromRow(row.content_data, String(row.sender ?? ''), Number(row.timestamp ?? 0));
					if (ref) refs.push(ref);
				}
			} finally {
				d.close();
			}
		} catch {
			/* unreadable/corrupt ledger — fall through to the artifact */
		}
	}

	if (refs.length === 0) {
		const artifactPath = path.join(dir, `${runId}.log`);
		if (isFile(artifactPath)) {
			try {
				const lines = fs.readFileSync(artifactPath, 'utf8').split(/\r?\n/);
				for (const line of lines) {
					const ref = sessionRefFromLine(line, 'worker');
					if (ref) refs.push(ref);
				}
			} catch {
				/* no sessions found anywhere */
			}
		}
	}
	return refs;
}

/**
 * The worker's pi session id: the worker's LAST one (retries spawn fresh sessions and the last
 * attempt is the one that settled the run), falling back to the last session of any agent.
 */
export function pickPiSession(refs: PiSessionRef[]): PiSessionRef | null {
	const workerRefs = refs.filter((r) => r.sender === 'worker');
	return workerRefs[workerRefs.length - 1] ?? refs[refs.length - 1] ?? null;
}

/**
 * Locate the session file in pi's per-folder store: ~/.pi/agent/sessions/<munged-cwd>/<...id>.jsonl.
 * null when the store is missing or the file is not there — the caller then passes the bare id
 * and lets pi resolve it (pi --session accepts a full/partial id, resolved against the cwd).
 */
export function findSessionFile(sessionId: string, opts: { piAgentDir?: string } = {}): string | null {
	if (!/^[^/\\]+$/.test(sessionId) || sessionId.includes('..')) return null;
	const sessionsRoot = path.join(opts.piAgentDir ?? path.join(os.homedir(), '.pi', 'agent'), 'sessions');
	let folders: fs.Dirent[];
	try {
		folders = fs.readdirSync(sessionsRoot, { withFileTypes: true });
	} catch {
		return null;
	}
	for (const folder of folders) {
		if (!folder.isDirectory()) continue;
		const folderPath = path.join(sessionsRoot, folder.name);
		let files: string[];
		try {
			files = fs.readdirSync(folderPath);
		} catch {
			continue;
		}
		for (const file of files) {
			if (file.endsWith('.jsonl') && file.includes(sessionId)) return path.join(folderPath, file);
		}
	}
	return null;
}

/**
 * Spawn the terminal: Windows Terminal first (a real tab, cwd pre-set), `start` + cmd as the
 * honest fallback. Detached, stdio ignored, unref'd — the server never waits on the child.
 * Throws when no launcher exists; the caller turns that into the response's error.
 */
export function spawnTerminal(cwd: string, sessionRef: string): string {
	if (process.platform !== 'win32') {
		throw new Error('opening a terminal is only wired on Windows right now');
	}
	try {
		const child = spawn('wt.exe', ['-d', cwd, 'cmd', '/k', 'pi', '--session', sessionRef], {
			detached: true,
			stdio: 'ignore'
		});
		child.unref();
		return 'wt';
	} catch {
		/* wt.exe not installed — fall through to cmd start */
	}
	const child = spawn('cmd.exe', ['/c', 'start', 'pi session', 'cmd', '/k', 'pi', '--session', sessionRef], {
		detached: true,
		stdio: 'ignore'
	});
	child.unref();
	return 'cmd';
}

export type SpawnTerminalFn = (cwd: string, sessionRef: string) => string;

/**
 * The pi-run session a receipt names, when this run executed on the embedded pi engine:
 * the receipt carries engine 'pi' plus the worker's sessionId/sessionFile — the transcript IS
 * the receipt, so chat and the terminal resolve the session from here instead of the zeroshot
 * ledger. Null for zeroshot runs (their session comes from the ledger's raw events).
 */
export interface PiRunReceiptRef {
	sessionId: string | null;
	sessionFile: string | null;
}

export function piRunSessionRef(run: RunSummary): PiRunReceiptRef | null {
	const r = run.receipt;
	if (!r || r.engine !== 'pi') return null;
	const sessionId = typeof r.sessionId === 'string' && r.sessionId ? r.sessionId : null;
	const sessionFile = typeof r.sessionFile === 'string' && r.sessionFile ? r.sessionFile : null;
	if (!sessionId && !sessionFile) return null;
	return { sessionId, sessionFile };
}

/**
 * Resolve a pi-run receipt ref to a session file that exists: the receipt's path when it is still
 * on disk, else pi's per-cwd store found by the session id. Null when the transcript is gone.
 */
export function resolvePiRunSessionFile(
	ref: PiRunReceiptRef,
	opts: { piAgentDir?: string } = {}
): string | null {
	if (ref.sessionFile && isFile(ref.sessionFile)) return ref.sessionFile;
	if (ref.sessionId) return findSessionFile(ref.sessionId, opts.piAgentDir ? { piAgentDir: opts.piAgentDir } : {});
	return null;
}

/**
 * The terminal route's whole answer, decided without touching SvelteKit (unit-testable):
 * 404 for an unknown row, 409 when the run never reached the engine or its ledger records no
 * pi session, 400 when no terminal launcher answers, 200 with the session id/file/launcher
 * otherwise. The spawn is injectable so tests never open a real window.
 *
 * A pi-engine run (receipt engine 'pi') skips the zeroshot ledger entirely: its receipt names
 * the worker's own pi session, and `pi --session <file>` resumes that real transcript — which
 * is exactly what zeroshot's --no-session runs could never offer.
 */
export function runTerminalResponse(
	runRowId: number,
	database: DatabaseSync = db(),
	opts: {
		zeroshotDir?: string;
		piAgentDir?: string;
		spawnTerminalFn?: SpawnTerminalFn;
	} = {}
): OpenTerminalResponse {
	if (!Number.isInteger(runRowId) || runRowId < 1) return { status: 404, body: { error: 'no such run' } };
	const run = getRun(runRowId, database);
	if (!run) return { status: 404, body: { error: 'no such run' } };

	// Where the worker sat: the item's target project — the same folder pi reopens in the terminal.
	const cwdRow = database
		.prepare(
			`SELECT w.targetProject AS targetProject FROM runs r JOIN work_items w ON w.id = r.workItemId WHERE r.id = ?`
		)
		.get(runRowId) as Row | undefined;
	const target = cwdRow && typeof cwdRow.targetProject === 'string' ? cwdRow.targetProject : null;
	const cwd = target !== null && fs.existsSync(target) ? target : os.homedir();

	const spawnFn = opts.spawnTerminalFn ?? spawnTerminal;

	// The pi engine: the receipt names the session, no ledger involved.
	const piRef = piRunSessionRef(run);
	if (piRef) {
		const sessionFile = resolvePiRunSessionFile(piRef, opts.piAgentDir ? { piAgentDir: opts.piAgentDir } : {});
		if (!sessionFile) {
			return { status: 409, body: { error: 'the run\u2019s pi session file is gone — the transcript cannot be reopened' } };
		}
		let launcher: string;
		try {
			launcher = spawnFn(cwd, sessionFile);
		} catch (e) {
			return { status: 400, body: { error: e instanceof Error ? e.message : String(e) } };
		}
		return {
			status: 200,
			body: { sessionId: piRef.sessionId ?? path.basename(sessionFile).replace(/\.jsonl$/, ''), sessionFile, launcher }
		};
	}

	if (!run.runId) {
		return { status: 409, body: { error: 'this run never reached the engine (no zeroshot run id)' } };
	}

	const ref = pickPiSession(extractPiSessions(run.runId, opts.zeroshotDir ? { zeroshotDir: opts.zeroshotDir } : {}));
	if (!ref) {
		return { status: 409, body: { error: 'the run ledger records no pi session for this run' } };
	}

	const sessionFile = findSessionFile(ref.id, opts.piAgentDir ? { piAgentDir: opts.piAgentDir } : {});
	// zeroshot launches pi workers with `--no-session` (its adapter's contract), so the ledger's
	// session id is ephemeral — pi's store has no file for it and `pi --session <id>` cannot resume
	// a run that no longer exists. Say so, and point at the chat surface that seeds from the ledger.
	if (!sessionFile) {
		return {
			status: 409,
			body: { error: 'zeroshot launches pi workers with --no-session — this run has no session file to resume. Use Chat to continue the work with the run\u2019s context.' }
		};
	}
	let launcher: string;
	try {
		launcher = spawnFn(cwd, sessionFile as string);
	} catch (e) {
		return { status: 400, body: { error: e instanceof Error ? e.message : String(e) } };
	}
	return { status: 200, body: { sessionId: ref.id, sessionFile, launcher } };
}
