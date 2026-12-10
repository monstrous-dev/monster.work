import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { SessionManager } from '@earendil-works/pi-coding-agent';
import { describe, expect, it } from 'vitest';
import { db, closeDb } from '$lib/server/db';
import { insertDirectSession, getDirectSessionRow, migrateDirectSessionFiles } from '$lib/server/direct';
import { forkItemSessionToProject } from '$lib/server/pi';
import { registerProject } from '$lib/server/projects';
import { listForApp, listProjectSessions, readSessionTranscript } from '$lib/server/session-store';
import {
	createWorkItem,
	handOffItemSession,
	setSessionHandoffWriter,
	getWorkItemByPublicId
} from '$lib/server/workitems';

// ——— the shared pi session store (2026-12-10): pi's native per-cwd dir is the one both sides read ———
// Tests never touch the real ~/.pi/agent/sessions: every session here is created through the SDK's
// own SessionManager into a throwaway dir, which is exactly what list/forkFrom see in production.

function tmpDir(prefix: string): string {
	return fs.mkdtempSync(path.join(os.tmpdir(), `${prefix}-`));
}

/** A real throwaway folder — registerProject refuses paths that are not directories. */
function newProject(name: string): { id: number; path: string } {
	const dir = tmpDir(`store-${name.toLowerCase()}`);
	const out = registerProject({ name, path: dir });
	if (!out.ok) throw new Error(out.error);
	return { id: out.project.id, path: dir };
}

/** A session file in `dir` via the SDK itself — the header (id, cwd) is what discovery reads. */
function makeSession(cwd: string, dir: string, firstMessage: string): string {
	fs.mkdirSync(dir, { recursive: true });
	const manager = SessionManager.create(cwd, dir);
	manager.appendMessage({ role: 'user', content: firstMessage, timestamp: Date.now() });
	const file = manager.getSessionFile();
	if (!file) throw new Error('the session file never materialized');
	return file;
}

describe('listProjectSessions — what a pi terminal would list', () => {
	it('returns the sessions a /resume picker would show for the project folder', async () => {
		const project = newProject('Listing');
		const store = tmpDir('store-listing');
		makeSession(project.path, store, 'first terminal session');
		makeSession(project.path, store, 'second terminal session');
		const sessions = await listProjectSessions(project.path, store);
		expect(sessions).toHaveLength(2);
		expect(sessions.every((s) => s.cwd === project.path)).toBe(true);
	});
});

describe('listForApp — the app-side join with source labels', () => {
	it('labels app, terminal and handoff sessions in one listing', async () => {
		closeDb();
		const d = db();
		const project = newProject('Labels');
		const store = tmpDir('store-labels');
		const tmpHome = tmpDir('home-labels');

		// app: a direct session row pointing at a store file
		const appFile = makeSession(project.path, store, 'the app session');
		const row = insertDirectSession(project.id, 'The app session');
		d.prepare('UPDATE direct_sessions SET sessionFile = ? WHERE key = ?').run(appFile, row.key);

		// terminal: a store file no row owns
		makeSession(project.path, store, 'a terminal session');

		// handoff: a done item's fork, via the wired writer — into the SAME store dir we list
		const itemDir = path.join(tmpHome, 'pi-sessions');
		const item = createWorkItem({ title: 'Hand off me', spec: 'A finished item.', targetProject: project.path }, d);
		fs.mkdirSync(path.join(itemDir, item.publicId), { recursive: true });
		makeSession(path.join(tmpHome, 'items', item.publicId), path.join(itemDir, item.publicId), 'the item chat');
		setSessionHandoffWriter((publicId: string, title: string, projectPath: string) =>
			forkItemSessionToProject(publicId, title, projectPath, store, tmpHome)
		);
		handOffItemSession(item.id, d);

		const sessions = await listForApp(project.id, d, store);
		const bySource = (source: string) => sessions.filter((s) => s.source === source);
		expect(bySource('app')).toHaveLength(1);
		expect(bySource('app')[0].sessionKey).toBe(row.key);
		expect(bySource('terminal')).toHaveLength(1);
		expect(bySource('handoff')).toHaveLength(1);
		expect(bySource('handoff')[0].name).toBe('monster.work — Hand off me');
		// the hand-off is recorded once on the item
		expect(getWorkItemByPublicId(item.publicId, d)?.handoffSessionFile).toBe(bySource('handoff')[0].path);
	});

	it('lists nothing for a hidden project (the demo) or an unknown id', async () => {
		closeDb();
		const d = db();
		const project = newProject('Hidden');
		const store = tmpDir('store-hidden');
		makeSession(project.path, store, 'hidden session');
		d.prepare('UPDATE projects SET hidden = 1 WHERE id = ?').run(project.id);
		expect(await listForApp(project.id, d, store)).toEqual([]);
		expect(await listForApp(999999, d, store)).toEqual([]);
	});
});

describe('migrateDirectSessionFiles — the one-time legacy move', () => {
	it('forks legacy files into the native store, renames them, re-points the rows, and runs once', () => {
		closeDb();
		const d = db();
		const project = newProject('Migration');
		const tmpHome = tmpDir('home-migration');
		const legacyDir = path.join(tmpHome, 'direct-sessions');
		fs.mkdirSync(legacyDir, { recursive: true });
		const storeDir = tmpDir('store-migration');

		const legacyFile = makeSession(project.path, legacyDir, 'the legacy transcript');
		const row = insertDirectSession(project.id, 'Legacy session');
		d.prepare('UPDATE direct_sessions SET sessionFile = ? WHERE key = ?').run(legacyFile, row.key);

		const moved = migrateDirectSessionFiles(tmpHome, d, () => storeDir);
		expect(moved).toBe(1);
		const updated = getDirectSessionRow(row.key, d);
		expect(updated?.sessionFile).toBeTruthy();
		expect(updated?.sessionFile?.startsWith(storeDir)).toBe(true);
		// copy, never move: the legacy dir is left untouched for cheap rollback
		expect(fs.existsSync(legacyFile)).toBe(true);
		// the fork is named so the terminal picker shows the origin
		expect(SessionManager.open(updated!.sessionFile!).getSessionName()).toBe('monster.work — Legacy session');
		// a project that no longer resolves is skipped, not fatal (no row points at it, so the
		// scan simply finds nothing) — and the marker means the second call is a no-op
		expect(migrateDirectSessionFiles(tmpHome, d, () => storeDir)).toBe(0);
	});
});

describe('readSessionTranscript — the file is the transcript', () => {
	it('maps a stored session file to user/assistant turns', () => {
		const dir = tmpDir('transcript-store');
		const cwd = tmpDir('transcript-cwd');
		fs.mkdirSync(dir, { recursive: true });
		const manager = SessionManager.create(cwd, dir);
		manager.appendMessage({ role: 'user', content: 'hello there', timestamp: Date.now() });
		manager.appendMessage({
			role: 'assistant',
			content: [{ type: 'text', text: 'the reply' }],
			timestamp: Date.now(),
			// the SDK types an assistant message with its provider envelope; the transcript reader
			// only reads role/content, so the fixture fills the rest with stubs
			api: 'openai-completions',
			provider: 'test',
			model: 'test-model',
			usage: { input: 1, output: 1 },
			stopReason: 'stop',
			...({} as object)
		} as Parameters<typeof manager.appendMessage>[0]);
		const file = manager.getSessionFile();
		if (!file) throw new Error('the session file never materialized');
		const turns = readSessionTranscript(file);
		expect(turns.map((t) => `${t.role}: ${t.text}`)).toEqual(['user: hello there', 'assistant: the reply']);
	});

	it('returns nothing for a file that is not a session', () => {
		const dir = tmpDir('transcript-junk');
		fs.mkdirSync(dir, { recursive: true });
		const junk = path.join(dir, 'junk.jsonl');
		fs.writeFileSync(junk, 'not json at all\n', 'utf8');
		expect(readSessionTranscript(junk)).toEqual([]);
	});
});

describe('handOffItemSession — the done gate gift', () => {
	it('forks the item chat into the project store once, and only for pathed projects', () => {
		closeDb();
		const d = db();
		const project = newProject('Handoff');
		const storeDir = tmpDir('store-handoff-direct');
		const tmpHome = tmpDir('home-handoff');
		setSessionHandoffWriter((publicId: string, title: string, projectPath: string) =>
			forkItemSessionToProject(publicId, title, projectPath, storeDir, tmpHome)
		);

		const item = createWorkItem({ title: 'The handed work', spec: 'Finished work.', targetProject: project.path }, d);
		const itemSessions = path.join(tmpHome, 'pi-sessions', item.publicId);
		fs.mkdirSync(itemSessions, { recursive: true });
		makeSession(path.join(tmpHome, 'items', item.publicId), itemSessions, 'the item conversation');

		handOffItemSession(item.id, d);
		const first = getWorkItemByPublicId(item.publicId, d)?.handoffSessionFile;
		expect(first).toBeTruthy();
		expect(fs.existsSync(first!)).toBe(true);
		expect(SessionManager.open(first!).getSessionName()).toBe('monster.work — The handed work');

		// idempotent: the second call is a no-op (the NULL check is the guard)
		handOffItemSession(item.id, d);
		expect(getWorkItemByPublicId(item.publicId, d)?.handoffSessionFile).toBe(first);

		// an item with no target project never hands off
		const pathless = createWorkItem({ title: 'No target', spec: 'Nothing.' }, d);
		handOffItemSession(pathless.id, d);
		expect(getWorkItemByPublicId(pathless.publicId, d)?.handoffSessionFile).toBeNull();

		// an item whose chat never happened has nothing to fork
		const silent = createWorkItem({ title: 'Silent', spec: 'Nothing.', targetProject: project.path }, d);
		handOffItemSession(silent.id, d);
		expect(getWorkItemByPublicId(silent.publicId, d)?.handoffSessionFile).toBeNull();
	});
});
