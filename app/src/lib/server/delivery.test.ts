import { describe, expect, it } from 'vitest';
import type { DatabaseSync } from 'node:sqlite';
import { approveItem, deliver, GATE_PREFIX, rejectItem, type GitResult, type GitRunner } from './delivery';
import { listEventsForItem } from './events';
import { createWorkItem, finishRun, getWorkItemByPublicId, startRun } from './workitems';
import { freshDb } from './testing';

// ——— The delivery gate (ADR-0008, thin): nothing leaves the machine before the yes ———

const SPEC = 'A spec that is long enough for the intake contract.';

/** A scripted git: records every call and answers from a table. */
function fakeGit(answers: Record<string, Partial<GitResult>> = {}) {
	const calls: string[][] = [];
	const git: GitRunner = async (args) => {
		calls.push(args);
		const a = answers[args[0]] ?? {};
		return { code: a.code ?? 0, stdout: a.stdout ?? '', stderr: a.stderr ?? '' };
	};
	return { git, calls };
}

const AT_GATE = { 'rev-parse': { stdout: 'true\n' } };

function atTheGate(d: DatabaseSync, level: 'push' | 'pr' | 'ship' = 'push') {
	const item = createWorkItem(
		{ title: 'Ship the flag', spec: SPEC, targetProject: 'E:/repo', deliveryLevel: level },
		d
	);
	const run = startRun(item.id, d);
	finishRun(run.id, { status: 'done', runId: 'zs-9', receipt: { outcome: 'completed' } }, d);
	return getWorkItemByPublicId(item.publicId, d)!;
}

describe('deliver', () => {
	it('leave-local touches nothing', async () => {
		const { git, calls } = fakeGit();
		const r = await deliver('leave-local', 'E:/repo', { title: 't', publicId: 'p' }, git);
		expect(r).toMatchObject({ ok: true, stub: false, level: 'leave-local' });
		expect(calls).toEqual([]);
	});

	it('refuses without a target project or outside a repository — and commits nothing then', async () => {
		const { git, calls } = fakeGit({ 'rev-parse': { code: 128, stderr: 'fatal: not a git repository' } });
		expect(await deliver('push', null, { title: 't', publicId: 'p' }, git)).toMatchObject({ ok: false });
		const r = await deliver('push', 'E:/folder', { title: 't', publicId: 'p' }, git);
		expect(r).toMatchObject({ ok: false, stub: false });
		expect(r.summary).toMatch(/not a git repository/);
		expect(calls.map((c) => c[0])).toEqual(['rev-parse']);
	});

	it('push commits the working tree and pushes it; nothing to commit is fine', async () => {
		const { git, calls } = fakeGit({
			...AT_GATE,
			commit: { code: 1, stdout: 'On branch main\nnothing to commit, working tree clean\n' },
			push: { stderr: 'To github.com:x/y.git\n   main -> main\n' }
		});
		const r = await deliver('push', 'E:/repo', { title: 'Ship the flag', publicId: 'abc' }, git);
		expect(r).toMatchObject({ ok: true, stub: false, level: 'push' });
		expect(r.summary).toMatch(/pushed/);
		expect(calls).toEqual([
			['rev-parse', '--is-inside-work-tree'],
			['add', '-A'],
			['commit', '-m', 'Ship the flag (monster.work abc)'],
			['push']
		]);
	});

	it('a refused commit or push comes back with git’s own words', async () => {
		const commitFails = fakeGit({
			...AT_GATE,
			commit: { code: 128, stderr: 'fatal: unable to auto-detect email address' }
		});
		expect((await deliver('push', 'E:/repo', { title: 't', publicId: 'p' }, commitFails.git)).summary).toMatch(
			/git commit failed.*email/
		);
		const pushFails = fakeGit({
			...AT_GATE,
			push: { code: 1, stderr: 'fatal: could not read from remote repository' }
		});
		expect((await deliver('push', 'E:/repo', { title: 't', publicId: 'p' }, pushFails.git)).summary).toMatch(
			/git push failed/
		);
	});

	it('pr and ship are honest stubs: approved and committed, never pushed', async () => {
		const { git, calls } = fakeGit(AT_GATE);
		const r = await deliver('pr', 'E:/repo', { title: 't', publicId: 'p' }, git);
		expect(r).toMatchObject({ ok: true, stub: true, level: 'pr' });
		expect(r.summary).toMatch(/no pr adapter/);
		expect(calls.map((c) => c[0])).toEqual(['rev-parse', 'add', 'commit']);
	});
});

describe('approveItem', () => {
	it('delivers and closes the item, with an approved Update in its feed', async () => {
		const d = freshDb();
		const item = atTheGate(d);
		const { git } = fakeGit(AT_GATE);
		const outcome = await approveItem(item.publicId, d, git);
		expect(outcome.ok).toBe(true);
		if (!outcome.ok) return;
		expect(outcome.delivery).toMatchObject({ ok: true, level: 'push' });
		expect(outcome.item).toMatchObject({ status: 'done', lastRunNote: null });
		expect(listEventsForItem(item.id, d)[0]).toMatchObject({
			kind: 'note',
			text: expect.stringMatching(/^approved — pushed/)
		});
	});

	it('a delivery that fails leaves the item in review with the reason on it', async () => {
		const d = freshDb();
		const item = atTheGate(d);
		const { git } = fakeGit({ ...AT_GATE, push: { code: 1, stderr: 'fatal: authentication failed' } });
		const outcome = await approveItem(item.publicId, d, git);
		expect(outcome.ok).toBe(false);
		if (outcome.ok) return;
		expect(outcome.status).toBe(409);
		expect(outcome.error).toMatch(/authentication failed/);
		expect(outcome.item).toMatchObject({
			status: 'review',
			lastRunNote: `${GATE_PREFIX} git push failed: fatal: authentication failed`
		});
		expect(listEventsForItem(item.id, d)[0]?.kind).toBe('note');
	});

	it('a stub level closes the item and keeps the honest note', async () => {
		const d = freshDb();
		const item = atTheGate(d, 'ship');
		const outcome = await approveItem(item.publicId, d, fakeGit(AT_GATE).git);
		expect(outcome.ok).toBe(true);
		if (!outcome.ok) return;
		expect(outcome.delivery?.stub).toBe(true);
		expect(outcome.item.lastRunNote).toMatch(new RegExp(`^${GATE_PREFIX}`));
	});

	it('refuses an item that is not waiting, and an unknown one', async () => {
		const d = freshDb();
		const item = createWorkItem({ title: 'Queued', spec: SPEC }, d);
		expect(await approveItem(item.publicId, d, fakeGit().git)).toMatchObject({ ok: false, status: 409 });
		expect(await approveItem('nope', d, fakeGit().git)).toMatchObject({ ok: false, status: 404 });
	});
});

describe('rejectItem', () => {
	it('sends the item back to the queue with the reason, and the processor will not restart it', async () => {
		const d = freshDb();
		const item = atTheGate(d);
		const outcome = await rejectItem(item.publicId, 'the branch name is wrong', d);
		expect(outcome.ok).toBe(true);
		if (!outcome.ok) return;
		expect(outcome.item).toMatchObject({ status: 'queued', lastRunNote: 'the branch name is wrong' });
		expect(outcome.item.latestRun).not.toBeNull(); // it has a run — never an auto-start candidate again
		expect(listEventsForItem(item.id, d)[0]).toMatchObject({ kind: 'note', text: 'the branch name is wrong' });
	});

	it('the default reason when none is given; refuses an item not at the gate', async () => {
		const d = freshDb();
		const item = atTheGate(d);
		expect(await rejectItem(item.publicId, undefined, d)).toMatchObject({
			ok: true,
			item: { status: 'queued', lastRunNote: 'rejected at the delivery gate' }
		});
		const other = createWorkItem({ title: 'Queued', spec: SPEC }, d);
		expect(await rejectItem(other.publicId, undefined, d)).toMatchObject({ ok: false, status: 409 });
	});
});
