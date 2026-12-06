import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { DatabaseSync } from 'node:sqlite';
import {
	ChatError,
	buildChatContract,
	createFakeChatStarter,
	extractChatEdit,
	fakeChatReply,
	getWorkTypeGraphDetail,
	getWorkTypeGraphFacts,
	graphForRun,
	graphProcessContract,
	pendingDraft,
	toDraftView,
	WorkTypeChat,
	resetWorkTypeChat
} from '$lib/server/work-type-graphs';
import { diffSpecs, specFromJson, validateSpec, type GraphSpec } from '$lib/server/graphspec';
import { seedWorkTypeGraphs } from '$lib/server/seed';
import { freshDb } from '$lib/server/testing';
import { confirmClassification, createWorkItem, getWorkItemByPublicId } from '$lib/server/workitems';
import { rememberProposal } from '$lib/server/proposals';

// The work-type graph stack (chief's archetype stack, ported): seeded v1 graphs, the chat that
// proposes drafts, the approve/discard lifecycle that versions a graph, and the run bridge.

let HOME = '';
let TMP = '';

beforeEach(() => {
	HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'monster-wtg-'));
	TMP = HOME;
	vi.clearAllMocks();
	resetWorkTypeChat();
});

afterEach(() => {
	fs.rmSync(TMP, { recursive: true, force: true });
	resetWorkTypeChat();
});

function seededDb(): DatabaseSync {
	const d = freshDb();
	seedWorkTypeGraphs(d);
	return d;
}

// ——— the spec model ———

describe('graphspec', () => {
	it('every seeded graph passes validation', () => {
		const d = seededDb();
		for (const key of ['default', 'bugfix', 'feature', 'chore']) {
			const g = d.prepare('SELECT spec FROM graph_versions gv JOIN work_type_graphs g ON g.key = gv.typeKey WHERE g.key = ?').get(key) as
				| { spec: string }
				| undefined;
			expect(g, `seed for ${key}`).toBeTruthy();
			expect(validateSpec(specFromJson(g!.spec)).errors).toEqual([]);
		}
	});

	it('rejects an unbounded cycle, an unreachable node and a delivery level with no gate', () => {
		// unbounded cycle: a reject-less loop can never exit
		const loop: GraphSpec = {
			nodes: [
				{ key: 'a', kind: 'worker', title: 'A' },
				{ key: 'b', kind: 'worker', title: 'B' },
				{ key: 'deliver', kind: 'delivery', title: 'Deliver' }
			],
			edges: [
				{ from: 'a', to: 'b' },
				{ from: 'b', to: 'a' },
				{ from: 'a', to: 'deliver', on: 'pass' }
			],
			bounds: { maxRepairLoops: 2 },
			delivery: 'leave-local'
		};
		expect(validateSpec(loop).errors.join(' ')).toContain('unbounded');

		// the same loop with a reject edge is bounded and valid
		const bounded: GraphSpec = {
			...loop,
			edges: [
				{ from: 'a', to: 'b', on: 'pass' },
				{ from: 'b', to: 'a', on: 'reject' },
				{ from: 'a', to: 'deliver', on: 'pass' }
			]
		};
		expect(validateSpec(bounded).ok).toBe(true);

		// an unreachable node is named
		const orphan: GraphSpec = {
			nodes: [
				{ key: 'a', kind: 'worker', title: 'A' },
				{ key: 'lonely', kind: 'worker', title: 'Lonely' },
				{ key: 'deliver', kind: 'delivery', title: 'Deliver' }
			],
			edges: [{ from: 'a', to: 'deliver', on: 'pass' }],
			bounds: { maxRepairLoops: 2 },
			delivery: 'leave-local'
		};
		const orphanErrors = validateSpec(orphan).errors;
		expect(orphanErrors.join(' ')).toContain("'lonely' is unreachable");
		expect(orphanErrors.join(' ')).toContain("'lonely' can never reach a delivery node");

		// a delivery level beyond leave-local requires an approval gate
		const push: GraphSpec = {
			nodes: [
				{ key: 'a', kind: 'worker', title: 'A' },
				{ key: 'deliver', kind: 'delivery', title: 'Deliver' }
			],
			edges: [{ from: 'a', to: 'deliver', on: 'pass' }],
			bounds: { maxRepairLoops: 2 },
			delivery: 'push'
		};
		expect(validateSpec(push).errors.join(' ')).toContain('approval-gate');
	});
});

describe('extractChatEdit', () => {
	it('reads a monster-edit fence into an edit, stripping it from the prose', () => {
		const text = ['Sure.', '', '```monster-edit', '{"spec": {"nodes": [], "edges": [], "bounds": {"maxRepairLoops": 1}, "delivery": "leave-local"}, "summary": []}', '```'].join('\n');
		const r = extractChatEdit(text);
		expect(r.kind).toBe('edit');
		if (r.kind === 'edit') {
			expect(r.reply).toBe('Sure.');
			expect(r.edit.spec).toMatchObject({ delivery: 'leave-local' });
		}
	});

	it('reports a malformed monster-edit fence instead of ignoring it', () => {
		const text = 'Trying:\n\n```monster-edit\nnot json at all\n```';
		const r = extractChatEdit(text);
		expect(r.kind).toBe('malformed');
		if (r.kind === 'malformed') expect(r.raw).toBe('not json at all');
	});

	it('accepts a bare top-level edit envelope and plain prose with no fence', () => {
		const bare = extractChatEdit('{"spec": {"nodes": [], "edges": [], "bounds": {"maxRepairLoops": 1}, "delivery": "leave-local"}, "summary": []}');
		expect(bare.kind).toBe('edit');
		const none = extractChatEdit('Just words, no change.');
		expect(none).toMatchObject({ kind: 'none', reply: 'Just words, no change.' });
	});
});

// ——— the chat + draft lifecycle ———

describe('the work-type process chat', () => {
	it('the contract carries the current spec and the monster-edit fence', () => {
		const d = seededDb();
		const spec = specFromJson((d.prepare('SELECT spec FROM graph_versions WHERE typeKey = ?').get('bugfix') as { spec: string }).spec);
		const contract = buildChatContract(spec);
		expect(contract).toContain('monster-edit');
		expect(contract).toContain('"delivery":"leave-local"');
		expect(contract).toContain('never a partial patch');
	});

	it('a plain answer stores prose and proposes nothing', async () => {
		const d = seededDb();
		const starter = createFakeChatStarter((p) => fakeChatReply(p, 'plain'));
		const chat = new WorkTypeChat({ database: d, starter });
		const turn = await chat.sendMessage('bugfix', 'why is the approval gate here?');
		expect(turn.draft).toBeNull();
		expect(turn.errors).toEqual([]);
		expect(chat.listMessages('bugfix').map((m) => m.role)).toEqual(['user', 'assistant']);
		expect(getWorkTypeGraphFacts('bugfix', d).pendingDraftId).toBeNull();
	});

	it('a valid edit becomes a pending draft with a node-level diff; the chat locks until it is decided', async () => {
		const d = seededDb();
		const starter = createFakeChatStarter((p) => fakeChatReply(p, 'add-reviewer'));
		const chat = new WorkTypeChat({ database: d, starter });
		const turn = await chat.sendMessage('bugfix', 'add a security review after the build step');
		expect(turn.errors).toEqual([]);
		expect(turn.draft).not.toBeNull();
		expect(turn.draft!.baseVersion).toBe(1);
		expect(turn.draft!.diff.length).toBeGreaterThan(0);
		expect(turn.draft!.diff.some((x) => x.change === 'added')).toBe(true);
		expect(getWorkTypeGraphFacts('bugfix', d).pendingDraftId).toBe(turn.draft!.id);

		// the pending draft refuses a second turn
		await expect(chat.sendMessage('bugfix', 'and another thing')).rejects.toMatchObject({ code: 'pending-draft' });
		// the prompt carried the contract and the operator's words
		expect(starter.prompts[0]).toContain('monster-edit');
		expect(starter.prompts[0]).toContain('== OPERATOR ==\nadd a security review after the build step');
	});

	it('an invalid edit surfaces its errors and writes no draft', async () => {
		const d = seededDb();
		const chat = new WorkTypeChat({ database: d, starter: createFakeChatStarter((p) => fakeChatReply(p, 'invalid')) });
		const turn = await chat.sendMessage('bugfix', 'add a wizard');
		expect(turn.draft).toBeNull();
		expect(turn.errors.join(' ')).toContain('nodes.5.kind');
		expect(turn.errors.join(' ')).toContain('Invalid option');
		const system = chat.listMessages('bugfix').filter((m) => m.role === 'system');
		expect(system.map((m) => m.text).join(' ')).toContain('not applied');
	});

	it('approve inserts the next version, activates it and notes it with the proposing turn', async () => {
		const d = seededDb();
		const chat = new WorkTypeChat({ database: d, starter: createFakeChatStarter((p) => fakeChatReply(p, 'add-reviewer')) });
		const turn = await chat.sendMessage('bugfix', 'add a security review');
		const version = chat.approveDraft(turn.draft!.id);
		expect(version.version).toBe(2);
		expect(getWorkTypeGraphFacts('bugfix', d)).toMatchObject({ currentVersion: 2, versionCount: 2, pendingDraftId: null });
		const note = (d.prepare('SELECT note FROM graph_versions WHERE typeKey = ? AND version = 2').get('bugfix') as { note: string }).note;
		expect(note).toContain('approved from chat draft');
		expect(note).toContain('add a security review');
		// the draft is no longer pending; approving again is refused
		expect(pendingDraft('bugfix', d)).toBeNull();
		expect(() => chat.approveDraft(turn.draft!.id)).toThrow(/already approved/);
	});

	it('discard rejects the draft and leaves the current graph alone', async () => {
		const d = seededDb();
		const chat = new WorkTypeChat({ database: d, starter: createFakeChatStarter((p) => fakeChatReply(p, 'add-reviewer')) });
		const turn = await chat.sendMessage('bugfix', 'add a security review');
		chat.discardDraft(turn.draft!.id);
		expect(getWorkTypeGraphFacts('bugfix', d)).toMatchObject({ currentVersion: 1, versionCount: 1, pendingDraftId: null });
		// and the chat may propose again
		const next = await chat.sendMessage('bugfix', 'add a security review');
		expect(next.draft).not.toBeNull();
	});

	it('an identical proposal produces a note, not a draft', async () => {
		const d = seededDb();
		const spec = specFromJson((d.prepare('SELECT spec FROM graph_versions WHERE typeKey = ?').get('bugfix') as { spec: string }).spec);
		const reply = ['No change needed.', '', '```monster-edit', JSON.stringify({ spec, summary: [] }), '```'].join('\n');
		const chat = new WorkTypeChat({ database: d, starter: createFakeChatStarter(() => reply) });
		const turn = await chat.sendMessage('bugfix', 'keep it as is');
		expect(turn.note).toBe('identical');
		expect(turn.draft).toBeNull();
	});

	it('an unknown work type is refused; a live turn refuses a second one', async () => {
		const d = seededDb();
		let release: (() => void) | null = null;
		const gate = new Promise<string>((r) => (release = () => r('done')));
		const chat = new WorkTypeChat({
			database: d,
			starter: createFakeChatStarter(async () => {
				await gate;
				return 'ok';
			})
		});
		const inFlight = chat.sendMessage('bugfix', 'slow turn');
		await expect(chat.sendMessage('bugfix', 'quick turn')).rejects.toMatchObject({ code: 'busy' });
		await expect(chat.sendMessage('nope', 'hello')).rejects.toMatchObject({ code: 'unknown-type' });
		release!();
		const turn = await inFlight;
		expect(turn.reply).toBe('ok');
	});

	it('a failed session is recorded in the chat and surfaces as chat-failed', async () => {
		const d = seededDb();
		const chat = new WorkTypeChat({
			database: d,
			starter: createFakeChatStarter(() => new Error('provider exploded'))
		});
		await expect(chat.sendMessage('bugfix', 'hello')).rejects.toMatchObject({ code: 'chat-failed' });
		const system = chat.listMessages('bugfix').filter((m) => m.role === 'system');
		expect(system[system.length - 1].text).toContain('provider exploded');
	});
});

// ——— versions, detail payload and the run bridge ———

describe('the graph detail and the run bridge', () => {
	it('getWorkTypeGraphDetail renders the graph and the draft server-side', async () => {
		const d = seededDb();
		const chat = new WorkTypeChat({ database: d, starter: createFakeChatStarter((p) => fakeChatReply(p, 'add-reviewer')) });
		const turn = await chat.sendMessage('bugfix', 'add a security review');
		const detail = getWorkTypeGraphDetail('bug-fix', null, d);
		expect(detail).not.toBeNull();
		expect(detail!.current?.version).toBe(1);
		expect(detail!.selectedSvg).toContain('pele-node');
		expect(detail!.selectedSvg).toContain('data-node=');
		expect(detail!.selectedNodes.map((n) => n.key)).toContain('build');
		expect(detail!.draft).toMatchObject({ id: turn.draft!.id, baseVersion: 1 });
		expect(detail!.draftSvg).toContain('security-review');
		expect(detail!.messages.map((m) => m.role)).toEqual(['user', 'assistant']);
		// a past version renders on demand (still v1 — nothing else exists yet)
		expect(detail!.versions).toHaveLength(1);
	});

	it('graphForRun prefers the pinned version and falls back to the active one', async () => {
		const d = seededDb();
		const chat = new WorkTypeChat({ database: d, starter: createFakeChatStarter((p) => fakeChatReply(p, 'add-reviewer')) });
		const turn = await chat.sendMessage('bugfix', 'add a security review');
		const v1 = d.prepare('SELECT id FROM graph_versions WHERE typeKey = ? AND version = 1').get('bugfix') as { id: number };
		// pinned to v1 while v2 is active
		chat.approveDraft(turn.draft!.id);
		const run = graphForRun('bugfix', v1.id, d);
		expect(run!.version).toBe(1);
		expect(graphForRun('bugfix', null, d)!.version).toBe(2);
		expect(graphForRun(null, null, d)!.version).toBeGreaterThanOrEqual(1); // default's active graph
		expect(graphForRun('bugfix', null, freshDb())).toBeNull(); // an unseeded type carries no contract
	});

	it('the process contract compiles the graph into markdown a run input carries', () => {
		const d = seededDb();
		const spec = specFromJson((d.prepare('SELECT spec FROM graph_versions WHERE typeKey = ?').get('bugfix') as { spec: string }).spec);
		const md = graphProcessContract(spec);
		expect(md).toContain('## Process contract');
		expect(md).toContain('`leave-local`');
		expect(md).toContain('Fix the bug');
		expect(md).toContain('Acceptance review');
	});

	it('confirmClassification pins the type’s active graph version on the item', () => {
		const d = seededDb();
		const item = createWorkItem({ title: 'Fix the leak', spec: 'The pipe leaks.' }, d);
		rememberProposal(item.id, { profile: 'bugfix', targetProject: null, rationale: 'a bug', error: null });
		const queued = confirmClassification(item.publicId, 'bugfix', null, d);
		const active = d.prepare('SELECT currentVersionId FROM work_type_graphs WHERE key = ?').get('bugfix') as { currentVersionId: number };
		expect(queued.graphVersionId).toBe(active.currentVersionId);
	});
});

// ——— diff (kept honest: the summary the model proposes is never trusted) ———

describe('diffSpecs', () => {
	it('reports added nodes and edge changes, and identical specs diff to []', () => {
		const a: GraphSpec = {
			nodes: [
				{ key: 'build', kind: 'worker', title: 'Build' },
				{ key: 'deliver', kind: 'delivery', title: 'Deliver' }
			],
			edges: [
				{ from: 'build', to: 'deliver', on: 'pass' },
				{ from: 'build', to: 'deliver', on: 'reject' }
			],
			bounds: { maxRepairLoops: 2 },
			delivery: 'leave-local'
		};
		const b: GraphSpec = {
			nodes: [
				{ key: 'build', kind: 'worker', title: 'Build' },
				{ key: 'review', kind: 'reviewer', title: 'Review' },
				{ key: 'deliver', kind: 'delivery', title: 'Deliver' }
			],
			edges: [
				{ from: 'build', to: 'review', on: 'pass' },
				{ from: 'review', to: 'deliver', on: 'pass' },
				{ from: 'review', to: 'build', on: 'reject' }
			],
			bounds: { maxRepairLoops: 2 },
			delivery: 'leave-local'
		};
		const diff = diffSpecs(a, b);
		expect(diff.some((x) => x.node === 'review' && x.change === 'added')).toBe(true);
		expect(diff.some((x) => x.node === 'build' && x.change === 'edge-changed')).toBe(true);
		expect(diffSpecs(a, a)).toEqual([]);
	});

	it('toDraftView recomputes the diff when the stored summary is unusable', async () => {
		const d = seededDb();
		const chat = new WorkTypeChat({ database: d, starter: createFakeChatStarter((p) => fakeChatReply(p, 'add-reviewer')) });
		const turn = await chat.sendMessage('bugfix', 'add a security review');
		// forget the stored summary: the view recomputes it against the base spec
		d.prepare('UPDATE work_type_drafts SET summary = NULL WHERE id = ?').run(turn.draft!.id);
		const row = d.prepare('SELECT * FROM work_type_drafts WHERE id = ?').get(turn.draft!.id) as Record<string, unknown>;
		const view = toDraftView(
			{
				id: Number(row.id),
				typeKey: String(row.typeKey),
				baseVersionId: Number(row.baseVersionId),
				spec: String(row.spec),
				summary: null,
				status: String(row.status),
				createdAt: String(row.createdAt)
			},
			d
		);
		expect(view.baseVersion).toBe(1);
		expect(view.diff.length).toBeGreaterThan(0);
		expect(view.diff.some((x) => x.change === 'added')).toBe(true);
	});
});
