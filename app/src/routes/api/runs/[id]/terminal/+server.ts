import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { runTerminalResponse } from '$lib/server/session-terminal';

// POST /api/runs/<runRowId>/terminal — open the run's pi session in a real terminal on this
// machine: `pi --session <file>` in the project folder, Windows Terminal first, cmd `start`
// as the fallback. The session id is read from zeroshot's own per-run message ledger
// (read-only, no model call); the spawn is one detached child — the same trust the
// FolderPicker endpoint carries on a loopback server owned by the operator. Validation and
// the spawn live in session-terminal.ts (unit-tested); this file only maps the outcome onto
// HTTP — an error body that names the reason, never a stack trace.
export const POST: RequestHandler = ({ params }) => {
	const id = Number(params.id);
	if (!Number.isInteger(id) || id < 1) return json({ error: 'no such run' }, { status: 404 });
	const out = runTerminalResponse(id);
	return json(out.body, { status: out.status });
};
