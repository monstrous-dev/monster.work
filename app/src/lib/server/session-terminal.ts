import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync, type SQLOutputValue } from 'node:sqlite';
import type { RunSummary } from '$lib/types';

// ——— Resolve a run's pi session (read-only) ———
// Chat opens a run's session: pi-engine runs fork the REAL session the receipt names
// (sessionId/sessionFile), zeroshot-era runs seed a fresh session with the ledger transcript
// (~/.zeroshot/<runId>.db carries the worker's raw pi events, including "type":"session" lines).
// Sessions open SILENTLY inside the app — the OS-terminal spawn path was removed (2026-12-17,
// "never show terminal windows"); these helpers exist for chat and for legacy-ledger reads only.

type Row = Record<string, SQLOutputValue>;

export interface PiSessionRef {
	/** The pi session id from the ledger's raw "type":"session" event. */
	id: string;
	/** Which cluster agent owned it (the worker's is the one a person wants). */
	sender: string;
	at: number;
}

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
 * The pi-run session a receipt names, when this run executed on the embedded pi engine:
 * the receipt carries engine 'pi' plus the worker's sessionId/sessionFile — the transcript IS
 * the receipt, so chat resolves the session from here instead of the zeroshot ledger. Null for zeroshot runs (their session comes from the ledger's raw events).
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
