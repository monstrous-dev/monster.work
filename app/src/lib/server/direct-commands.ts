import type { DatabaseSync } from 'node:sqlite';
import type { AgentSession } from '@earendil-works/pi-coding-agent';
import { SessionManager } from '@earendil-works/pi-coding-agent';
import { getRuntime } from '$lib/server/pi';
import { DIRECT_COMMAND_DEFS } from '$lib/types';
import { listProjectSessions } from '$lib/server/session-store';

// ——— pi's native slash commands, mapped onto the SDK (2026-12-10 spec §6) ———
// pi's /new /resume /fork … are interactive-TUI code; an embedded session has no prompt-level
// equivalent. This table IS the mapping: each command calls the SDK call the TUI command would.
// pi has first claim on the /name only when the table knows it; any other /word falls through to
// a normal turn with prompt-template expansion on, so the project's own .pi templates still work.

/** pi's thinking levels (pi-agent-core's ThinkingLevel — re-declared here to avoid a transitive import). */
const THINKING_LEVELS = ['off', 'minimal', 'low', 'medium', 'high', 'xhigh', 'max'] as const;
type ThinkingLevelValue = (typeof THINKING_LEVELS)[number];

export const DIRECT_COMMANDS = ['new', 'resume', 'fork', 'rename', 'model', 'compact', 'thinking', 'help'] as const;

export type DirectCommand = (typeof DIRECT_COMMANDS)[number];

/** The row fields a command needs — direct.ts's DirectSessionRow satisfies this structurally. */
export interface DirectCommandRow {
	key: string;
	projectId: number;
	title: string;
	sessionFile: string | null;
}

export interface DirectCommandContext {
	row: DirectCommandRow;
	projectPath: string;
	home: string;
	database: DatabaseSync;
	/** The full pi session (live or freshly opened) — /model, /compact, /thinking act on it. */
	getSession: () => Promise<AgentSession>;
	/** Drop the live session so the next send reopens from the (switched) file. */
	release: () => void;
	/** Point the row at another session file (null = fresh transcript on next send). */
	setRowFile: (file: string | null) => void;
	/** Ledger writes the commands need themselves — the /new boundary marker (directEvents cuts there). */
	ledgerEvent?: (kind: 'session', text: string) => void;
	/** Test seam: overrides where forkFrom writes. Omitted = pi's native per-cwd store. */
	sessionDir?: string;
}

export interface DirectCommandResult {
	text: string;
	/** The row changed identity (new/resume/fork) — the canvas should refetch history. */
	switched?: boolean;
}

/** Exactly the /help list — one line per command, derived from the shared defs (types.ts). */
const HELP_LINES = DIRECT_COMMAND_DEFS.map((d) => `/${d.name}${d.args ? ` ${d.args}` : ''} — ${d.description}`).join(
	'\n'
);

function isCommandShape(text: string): DirectCommand | null {
	const m = /^\/([a-zA-Z][a-zA-Z0-9_-]*)(?:\s+([\s\S]+))?$/.exec(text.trim());
	if (!m) return null;
	return (DIRECT_COMMANDS as readonly string[]).includes(m[1].toLowerCase())
		? (m[1].toLowerCase() as DirectCommand)
		: null;
}

function commandArgs(text: string): string | undefined {
	const m = /^\s*\/[a-zA-Z][a-zA-Z0-9_-]*(?:\s+([\s\S]+))?$/.exec(text);
	return m?.[1]?.trim() || undefined;
}

/** One session in a /resume listing — `1. name — first message (2h ago, app)`. */
function resumeLine(
	index: number,
	s: { name?: string; firstMessage: string; modified: Date; source?: string }
): string {
	const label = s.name ?? s.firstMessage.split('\n')[0].slice(0, 60) ?? '(empty)';
	const mins = Math.max(0, Math.round((Date.now() - s.modified.getTime()) / 60_000));
	const when = mins < 60 ? `${mins}m` : `${Math.round(mins / 60)}h`;
	const src = s.source ? `, ${s.source}` : '';
	return `${index}. ${label} (${when}${src})`;
}

/** Run one /command. Null = not a table command (falls through to a normal model turn). */
export async function handleDirectCommand(
	text: string,
	ctx: DirectCommandContext
): Promise<DirectCommandResult | null> {
	const command = isCommandShape(text);
	if (!command) return null;
	const args = commandArgs(text);
	try {
		return await runCommand(command, args, ctx);
	} catch (e) {
		return { text: `⚠ ${e instanceof Error ? e.message : String(e)}` };
	}
}

async function runCommand(
	command: DirectCommand,
	args: string | undefined,
	ctx: DirectCommandContext
): Promise<DirectCommandResult> {
	switch (command) {
		case 'help':
			return { text: HELP_LINES };

		case 'new': {
			// pi-faithful: /new resets THIS row to a fresh transcript; the old file stays in the
			// store, reachable via /resume. The next send materializes the new session file.
			ctx.setRowFile(null);
			ctx.release();
			// The canvas's cold replay must NOT resurface the row's earlier turns: the marker is
			// the boundary directEvents cuts at (the replay otherwise reads the row's whole ledger).
			ctx.ledgerEvent?.('session', '/new — earlier turns belong to the previous conversation');
			return { text: 'New session — the previous conversation stays resumable with /resume.', switched: true };
		}

		case 'resume': {
			const sessions = await listProjectSessions(ctx.projectPath, ctx.sessionDir);
			if (sessions.length === 0) return { text: "No sessions in this project's store yet." };
			const rows = sessions.map((s) => ({
				path: s.path,
				id: s.id as string,
				name: s.name,
				firstMessage: s.firstMessage,
				modified: s.modified
			}));
			let target: (typeof rows)[number] | undefined;
			if (args) {
				const n = /^\d+$/.test(args) ? Number(args) : NaN;
				if (Number.isInteger(n) && n >= 1 && n <= rows.length) {
					target = rows[n - 1];
				} else {
					const matches = rows.filter((r) => r.id.startsWith(args));
					if (matches.length === 1) target = matches[0];
					if (matches.length > 1)
						return { text: `"${args}" matches ${matches.length} sessions — give more of the id.` };
				}
				if (!target) return { text: `No session "${args}" here — /resume without an argument lists them.` };
			} else {
				return {
					text: ['Recent sessions of this project:', ...rows.slice(0, 10).map((r, i) => resumeLine(i + 1, r))].join(
						'\n'
					)
				};
			}
			ctx.setRowFile(target.path);
			ctx.release();
			const label = target.name ?? target.firstMessage.split('\n')[0].slice(0, 60) ?? target.path;
			return { text: `Resumed "${label}".`, switched: true };
		}

		case 'fork': {
			const source = ctx.row.sessionFile;
			if (!source) return { text: 'Nothing to fork yet — send a message first so the session file exists.' };
			const fork = ctx.sessionDir
				? SessionManager.forkFrom(source, ctx.projectPath, ctx.sessionDir)
				: SessionManager.forkFrom(source, ctx.projectPath);
			const file = fork.getSessionFile();
			if (file) fork.appendSessionInfo(`${ctx.row.title} (fork)`);
			ctx.setRowFile(file ?? null);
			ctx.release();
			return { text: `Forked into "${ctx.row.title} (fork)".`, switched: file !== undefined };
		}

		case 'rename': {
			const name = args?.trim();
			if (!name) return { text: 'Usage: /rename <name>' };
			if (name.length > 120) return { text: 'A name is at most 120 characters.' };
			if (!ctx.row.sessionFile) {
				return { text: 'No session file yet — send a message first; the file appears with the first turn.' };
			}
			SessionManager.open(ctx.row.sessionFile).appendSessionInfo(name);
			ctx.release();
			return { text: `Renamed to "${name}".` };
		}

		case 'model': {
			const session = await ctx.getSession();
			const current = session.model;
			const available = (await getRuntime(ctx.home)).getAvailableSnapshot();
			if (!args) {
				const lines = available.slice(0, 12).map((m) => {
					const ref = `${m.provider}/${m.id}`;
					const now = current && m.provider === current.provider && m.id === current.id ? ' ← current' : '';
					return `- ${ref}${now}`;
				});
				const more = available.length > 12 ? `\n… ${available.length - 12} more — narrow with /model <query>` : '';
				return { text: `Available models:\n${lines.join('\n')}${more}` };
			}
			const q = args.toLowerCase();
			const matches = available.filter((m) => `${m.provider}/${m.id}`.toLowerCase().includes(q));
			if (matches.length === 0) return { text: `No model matches "${args}".` };
			if (matches.length > 1) {
				return {
					text: [
						`"${args}" matches ${matches.length} models:`,
						...matches.slice(0, 8).map((m) => `- ${m.provider}/${m.id}`)
					].join('\n')
				};
			}
			await session.setModel(matches[0]);
			return { text: `Model set to ${matches[0].provider}/${matches[0].id}.` };
		}

		case 'compact': {
			const session = await ctx.getSession();
			const result = await session.compact();
			const summary = (result as { summary?: string }).summary;
			return { text: summary ? `Context compacted — ${summary.split('\n')[0]}` : 'Context compacted.' };
		}

		case 'thinking': {
			const session = await ctx.getSession();
			if (!args) {
				return { text: `Thinking level is "${session.thinkingLevel}". Levels: ${THINKING_LEVELS.join(', ')}` };
			}
			const level = args.toLowerCase() as ThinkingLevelValue;
			if (!(THINKING_LEVELS as readonly string[]).includes(level)) {
				return { text: `Unknown level "${args}" — one of ${THINKING_LEVELS.join(', ')}.` };
			}
			session.setThinkingLevel(level);
			return { text: `Thinking level set to ${level}.` };
		}
	}
}
