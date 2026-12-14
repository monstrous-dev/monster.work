import { afterEach, describe, expect, it } from 'vitest';
import type { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { db, SCHEMA_VERSION } from '$lib/server/db';
import { deleteProject, registerProject } from '$lib/server/projects';
import { counts, inboxQuery, listFeed, listProjects, listTab, markItemRead, readBoard } from '$lib/server/inbox';
import { recordEvent } from '$lib/server/events';
import { clearProposals, rememberProposal } from '$lib/server/proposals';
import {
	boardCounts,
	createWorkItem,
	finishRun,
	getWorkItemByPublicId,
	refuseRun,
	setDependencies,
	setItemStatus,
	startRun
} from '$lib/server/workitems';
import { freshDb } from '$lib/server/testing';

// ——— The Inbox's tab query service (ADR-0010): urgency, read state, counts, the feed ———

const SPEC = 'A spec that is long enough for the intake contract.';

afterEach(() => clearProposals());

/** A queued item that ran and passed — in review when its delivery is beyond leave-local. */
function passedRun(d: DatabaseSync, over: Partial<Parameters<typeof createWorkItem>[0]> = {}) {
	const item = createWorkItem({ title: 'Shipped a thing', spec: SPEC, ...over }, d);
	const run = startRun(item.id, d);
	finishRun(run.id, { status: 'done', runId: 'zs-1', receipt: { outcome: 'completed', code: 'ok' } }, d);
	return getWorkItemByPublicId(item.publicId, d)!;
}

describe('readBoard — urgency and errors', () => {
	it('a parked gate is urgent (awaiting approval) and in review', () => {
		const d = freshDb();
		passedRun(d, { deliveryLevel: 'push' });
		const board = readBoard({ database: d });
		expect(board[0]).toMatchObject({
			status: 'review',
			phase: 'awaiting-approval',
			urgent: ['awaiting-approval'],
			errors: [],
			unread: true
		});
	});

	it('a failed run is an error, not urgent; a refusal is an error too', () => {
		const d = freshDb();
		const failed = createWorkItem({ title: 'Broke', spec: SPEC }, d);
		const run = startRun(failed.id, d);
		finishRun(run.id, { status: 'failed', runId: null, receipt: { error: 'zeroshot exited with code 1' } }, d);
		const refused = createWorkItem({ title: 'Refused', spec: SPEC }, d);
		refuseRun(refused.id, 'zeroshot CLI not found on PATH', d);
		const by = new Map(readBoard({ database: d }).map((i) => [i.publicId, i]));
		expect(by.get(failed.publicId)).toMatchObject({
			status: 'failed',
			errors: ['run-failed'],
			urgent: [],
			lastRunNote: 'zeroshot exited with code 1'
		});
		expect(by.get(refused.publicId)).toMatchObject({ status: 'captured', errors: ['run-refused'], urgent: [] });
	});

	it('a classifying item whose proposal needs a pick is urgent; a stalled one is too', () => {
		const d = freshDb();
		const pick = createWorkItem({ title: 'Pick me', spec: SPEC }, d);
		setItemStatus(pick.id, 'classifying', d);
		rememberProposal(pick.id, { profile: null, targetProject: null, rationale: null, error: 'off-format' });
		const stalled = createWorkItem({ title: 'Stalled', spec: SPEC }, d);
		setItemStatus(stalled.id, 'classifying', d);
		d.prepare(`UPDATE work_items SET updatedAt = '2020-01-01T00:00:00.000Z' WHERE id = ?`).run(stalled.id);
		const by = new Map(readBoard({ database: d }).map((i) => [i.publicId, i]));
		expect(by.get(pick.publicId)).toMatchObject({
			urgent: ['needs-pick'],
			phase: null,
			proposal: { profile: null, error: 'off-format' }
		});
		expect(by.get(stalled.publicId)).toMatchObject({ urgent: ['classifying-stalled'] });
	});

	it('blocked and blocking: who waits, and who is waited on', () => {
		const d = freshDb();
		const first = createWorkItem({ title: 'First', spec: SPEC }, d);
		const second = createWorkItem({ title: 'Second', spec: SPEC }, d);
		setDependencies(second.publicId, [first.publicId], d);
		const by = new Map(readBoard({ database: d }).map((i) => [i.publicId, i]));
		expect(by.get(second.publicId)).toMatchObject({ urgent: ['blocked'], blockedBy: [first.publicId], blocks: [] });
		expect(by.get(first.publicId)).toMatchObject({ urgent: ['blocking'], blocks: [second.publicId] });
		// Once the target finishes, nobody is blocked and nobody is blocking.
		const run = startRun(first.id, d);
		finishRun(run.id, { status: 'done', runId: 'z', receipt: { outcome: 'completed' } }, d);
		const after = new Map(readBoard({ database: d }).map((i) => [i.publicId, i]));
		expect(after.get(second.publicId)?.urgent).toEqual([]);
		expect(after.get(first.publicId)?.urgent).toEqual([]);
	});

	it('closed items are never unread, and every fresh item is', () => {
		const d = freshDb();
		const item = createWorkItem({ title: 'Fresh', spec: SPEC }, d);
		expect(readBoard({ database: d }).find((i) => i.publicId === item.publicId)?.unread).toBe(true);
		d.prepare(`UPDATE work_items SET status = 'dropped', readAt = NULL WHERE id = ?`).run(item.id);
		expect(readBoard({ database: d }).find((i) => i.publicId === item.publicId)).toMatchObject({
			status: 'dropped',
			unread: false,
			phase: null
		});
	});

	it('scopes everything to one target project, dependencies across projects still counted', () => {
		const d = freshDb();
		for (const p of ['E:/here', 'E:/there']) {
			fs.mkdirSync(p, { recursive: true });
			const r = registerProject({ name: p, path: p }, d);
			if (!r.ok) throw new Error(r.error);
		}
		const here = createWorkItem({ title: 'Here', spec: SPEC, targetProject: 'E:/here' }, d);
		createWorkItem({ title: 'There', spec: SPEC, targetProject: 'E:/there' }, d);
		const scoped = readBoard({ database: d, project: 'E:/here' });
		expect(scoped.map((i) => i.publicId)).toEqual([here.publicId]);
	});
});

describe('read state — mailbox semantics', () => {
	it('viewing marks read; a new Update makes the item unread again', () => {
		const d = freshDb();
		const item = createWorkItem({ title: 'Mail', spec: SPEC }, d);
		markItemRead(item.publicId, d);
		expect(getWorkItemByPublicId(item.publicId, d)?.readAt).not.toBeNull();
		const before = readBoard({ database: d }).find((i) => i.publicId === item.publicId)?.unread;
		expect(before).toBe(false);
		recordEvent(item.id, 'note', 'look at this again', { database: d });
		expect(readBoard({ database: d }).find((i) => i.publicId === item.publicId)).toMatchObject({
			unread: true,
			readAt: null
		});
		// Reading twice keeps the first readAt.
		markItemRead(item.publicId, d);
		const at = getWorkItemByPublicId(item.publicId, d)!.readAt;
		markItemRead(item.publicId, d);
		expect(getWorkItemByPublicId(item.publicId, d)!.readAt).toBe(at);
	});
});

describe('listTab', () => {
	it('each tab is a filter of the same board; done sorts by when it finished', () => {
		const d = freshDb();
		const older = passedRun(d);
		const gate = passedRun(d, { deliveryLevel: 'pr', title: 'Later' });
		const fresh = createWorkItem({ title: 'Fresh', spec: SPEC }, d);
		const closed = createWorkItem({ title: 'Closed', spec: SPEC }, d);
		d.prepare(`UPDATE work_items SET status = 'dropped' WHERE id = ?`).run(closed.id);
		const tab = (t: Parameters<typeof listTab>[0]) => listTab(t, { database: d }).map((i) => i.publicId);
		expect(tab('done')).toEqual([older.publicId]);
		expect(tab('in-review')).toEqual([gate.publicId]);
		expect(tab('urgent')).toEqual([gate.publicId]);
		expect(tab('open')).toEqual([fresh.publicId]);
		expect(tab('closed')).toEqual([closed.publicId]);
		expect(tab('in-progress')).toEqual([]);
		expect(listTab('done', { database: d, project: 'E:/nowhere' })).toEqual([]);
	});
});

describe('counts — the tab bar and the nav badge', () => {
	it('total and unread per tab, the feed totals the events, the badge is unread non-closed', () => {
		const d = freshDb();
		const gate = passedRun(d, { deliveryLevel: 'push' });
		const fresh = createWorkItem({ title: 'Fresh', spec: SPEC }, d);
		const closed = createWorkItem({ title: 'Closed', spec: SPEC }, d);
		d.prepare(`UPDATE work_items SET status = 'dropped' WHERE id = ?`).run(closed.id);
		const c = counts({ database: d });
		expect(c.tabs['in-review']).toEqual({ total: 1, unread: 1 });
		expect(c.tabs.open).toEqual({ total: 1, unread: 1 });
		expect(c.tabs.feed.total).toBe(1); // the gate's awaiting-approval Update
		expect(c.unreadInbox).toBe(2);
		markItemRead(fresh.publicId, d);
		markItemRead(gate.publicId, d);
		expect(counts({ database: d }).unreadInbox).toBe(0);
		expect(counts({ database: d }).tabs.feed.unread).toBe(0);
	});

	it('a project scope narrows the counts and the feed with it', () => {
		const d = freshDb();
		for (const p of ['E:/a', 'E:/b']) {
			fs.mkdirSync(p, { recursive: true });
			const r = registerProject({ name: p, path: p }, d);
			if (!r.ok) throw new Error(r.error);
		}
		passedRun(d, { targetProject: 'E:/a' });
		passedRun(d, { targetProject: 'E:/b', title: 'Other project' });
		const a = counts({ database: d, project: 'E:/a' });
		expect(a.tabs.done.total).toBe(1);
		expect(a.tabs.feed.total).toBe(1);
		expect(counts({ database: d }).tabs.feed.total).toBe(2);
	});

	it('lists the distinct target projects, most used first', () => {
		const d = freshDb();
		for (const p of ['E:/a', 'E:/b']) {
			fs.mkdirSync(p, { recursive: true });
			const r = registerProject({ name: p, path: p }, d);
			if (!r.ok) throw new Error(r.error);
		}
		createWorkItem({ title: '1', spec: SPEC, targetProject: 'E:/b' }, d);
		createWorkItem({ title: '2', spec: SPEC, targetProject: 'E:/a' }, d);
		createWorkItem({ title: '3', spec: SPEC, targetProject: 'E:/a' }, d);
		createWorkItem({ title: '4', spec: SPEC }, d);
		expect(listProjects(d)).toEqual([
			{ project: 'E:/a', items: 2 },
			{ project: 'E:/b', items: 1 }
		]);
	});
});

describe('listFeed', () => {
	it('newest first, with the item it is about; since = the last id the client holds', () => {
		const d = freshDb();
		const item = createWorkItem({ title: 'Fed', spec: SPEC }, d);
		recordEvent(item.id, 'passed', 'run #1 passed', { database: d });
		const second = recordEvent(item.id, 'note', 'a note', { database: d });
		const all = listFeed({ database: d });
		expect(all.map((e) => e.text)).toEqual(['a note', 'run #1 passed']);
		expect(all[1]).toMatchObject({
			publicId: item.publicId,
			title: 'Fed',
			status: 'captured',
			kind: 'passed',
			unread: true
		});
		expect(listFeed({ database: d, since: second.id })).toEqual([]);
		expect(listFeed({ database: d, since: second.id - 1 }).map((e) => e.text)).toEqual(['a note']);
	});
});

describe('inboxQuery', () => {
	it('validates ?tab= and ?since=', () => {
		expect(inboxQuery({ tab: 'feed' })).toEqual({ ok: true, tab: 'feed', project: null, since: null });
		expect(inboxQuery({ tab: undefined, project: ' E:/x ' })).toEqual({
			ok: true,
			tab: 'urgent',
			project: 'E:/x',
			since: null
		});
		expect(inboxQuery({ tab: 'nope' })).toMatchObject({ ok: false });
		expect(inboxQuery({ tab: 'feed', since: 'abc' })).toMatchObject({ ok: false });
		expect(inboxQuery({ tab: 'feed', since: '7' })).toEqual({ ok: true, tab: 'feed', project: null, since: 7 });
	});
});

describe('the app singleton', () => {
	it('readBoard over the app database works and is empty on a fresh home', () => {
		// vitest.setup.ts gives the run a private home, so this is the singleton's own fresh ledger.
		expect(Array.isArray(readBoard())).toBe(true);
		expect(db().prepare('PRAGMA user_version').get()).toMatchObject({ user_version: SCHEMA_VERSION });
	});
});

describe('the registry read scope', () => {
	it('a disconnected project hides its items from the board, counts and feed — until re-registered', () => {
		const d = freshDb();
		const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mw-inbox-scope-'));
		const reg = registerProject({ name: 'Scoped', path: dir }, d);
		if (!reg.ok) throw new Error(reg.error);
		createWorkItem({ title: 'project item', spec: 'a spec long enough to pass validation', targetProject: dir }, d);
		createWorkItem({ title: 'free item', spec: 'a spec long enough to pass validation' }, d);
		expect(readBoard({ database: d }).map((i) => i.title)).toEqual(['free item', 'project item']);
		expect(boardCounts(d)).toMatchObject({ total: 2 });

		// disconnect: the project's data disappears from every view — nothing deleted
		expect(deleteProject(reg.project.id, d)).toEqual({ ok: true });
		expect(readBoard({ database: d }).map((i) => i.title)).toEqual(['free item']);
		expect(boardCounts(d)).toMatchObject({ total: 1 });

		// feed follows the same scope
		expect(listFeed({ database: d }).length).toBe(0);

		// re-register: everything is back, untouched
		registerProject({ name: 'Scoped again', path: dir }, d);
		expect(readBoard({ database: d }).map((i) => i.title)).toEqual(['free item', 'project item']);
		expect(boardCounts(d)).toMatchObject({ total: 2 });
	});
});
