import { describe, expect, it, vi } from 'vitest';
import { classifyProposal, extractJsonObject, isAbsolutePath, isSettledAtIntake, parseProposal } from './classify';
import { clearProposals, kickProposal } from './proposals';
import { FakePiSession, freshDb } from './testing';
import { createWorkItem } from './workitems';
import type { ClassifyDeps } from './classify';
import type { PiSessionLike } from './chat';

// ——— Classification: proposed by the model, never a guess ———

const ITEM = {
	title: 'Fix the login button',
	spec: 'The login button never submits on Safari 17. Make it submit and verify with a unit test.',
	targetProject: null,
	profile: null
};

describe('parseProposal', () => {
	it('takes a known profile and an absolute target the text states', () => {
		const p = parseProposal(
			'{"profile":"bugfix","targetProject":"E:/monster.work/app","rationale":"It is a bug."}',
			ITEM
		);
		expect(p).toEqual({
			profile: 'bugfix',
			targetProject: 'E:/monster.work/app',
			rationale: 'It is a bug.',
			error: null
		});
	});

	it('what the item already says wins: an intake profile skips the model, an intake target is echoed', () => {
		expect(parseProposal('{"profile":"chore"}', { ...ITEM, profile: 'feature' })).toEqual({
			profile: 'feature',
			targetProject: null,
			rationale: 'chosen at intake',
			error: null
		});
		expect(
			parseProposal('{"profile":"bugfix","targetProject":"E:/other"}', { ...ITEM, targetProject: 'E:/mine' })
		).toMatchObject({ profile: 'bugfix', targetProject: 'E:/mine' });
		// `default` is not a choice — the classifier may speak.
		expect(parseProposal('{"profile":"chore"}', { ...ITEM, profile: 'default' }).profile).toBe('chore');
	});

	it('an unknown key, a bare repo name or an off-format answer needs a manual pick', () => {
		const unknown = parseProposal('{"profile":"refactor","rationale":"x"}', ITEM);
		expect(unknown).toMatchObject({ profile: null, error: expect.stringContaining('refactor') });
		expect(parseProposal('{"profile":"bugfix","targetProject":"monster.work"}', ITEM)).toMatchObject({
			profile: 'bugfix',
			targetProject: null
		});
		expect(parseProposal('I think this is a bugfix, thanks', ITEM)).toMatchObject({
			profile: null,
			error: expect.stringContaining('off-format')
		});
	});
});

describe('extractJsonObject / isAbsolutePath', () => {
	it('bare, fenced, or buried in prose; braces inside strings do not fool it', () => {
		expect(extractJsonObject('{"a":1}')).toEqual({ a: 1 });
		expect(extractJsonObject('```json\n{"a":1}\n```')).toEqual({ a: 1 });
		expect(extractJsonObject('Sure! {"a":"}{","b":2} hope it helps')).toEqual({ a: '}{', b: 2 });
		expect(extractJsonObject('no json here')).toBeUndefined();
	});

	it('a drive letter, a leading slash or ~/, nothing else', () => {
		expect(isAbsolutePath('E:/x')).toBe(true);
		expect(isAbsolutePath('/home/me/x')).toBe(true);
		expect(isAbsolutePath('~/code')).toBe(true);
		expect(isAbsolutePath('C:\\x')).toBe(true);
		expect(isAbsolutePath('monster.work')).toBe(false);
	});
});

describe('classifyProposal', () => {
	const notReady: ClassifyDeps = {
		createSession: () => {
			throw new Error('must not be called');
		},
		isReady: async () => false,
		notAuthenticatedMessage: 'pi is not authenticated'
	};

	/** Deps whose session answers with the given text (or the given script). */
	function answering(
		run: FakePiSession['run'],
		ready = true
	): ClassifyDeps & { session: FakePiSession; created: number } {
		const state = { session: new FakePiSession(), created: 0 } as ClassifyDeps & {
			session: FakePiSession;
			created: number;
		};
		state.session.run = run;
		state.createSession = async () => {
			state.created++;
			return state.session as unknown as PiSessionLike;
		};
		state.isReady = async () => ready;
		state.notAuthenticatedMessage = 'pi is not authenticated';
		return state;
	}

	it('a profile chosen at intake needs no model call', async () => {
		const created = vi.fn();
		const p = await classifyProposal({ ...ITEM, profile: 'feature' }, { ...notReady, createSession: created });
		expect(p.profile).toBe('feature');
		expect(created).not.toHaveBeenCalled();
		expect(isSettledAtIntake({ ...ITEM, profile: 'default' })).toBe(false);
	});

	it('without credentials the proposal is a manual pick that says so', async () => {
		const p = await classifyProposal(ITEM, notReady);
		expect(p).toMatchObject({ profile: null, error: 'pi is not authenticated' });
	});

	it('a clean JSON answer becomes the proposal', async () => {
		const d = answering(() => {
			void d.session.finish('{"profile":"bugfix","rationale":"A broken button."}');
		});
		const p = await classifyProposal(ITEM, d);
		expect(p).toMatchObject({ profile: 'bugfix', rationale: 'A broken button.', error: null });
		expect(d.created).toBe(1);
		expect(d.session.dispose).toHaveBeenCalled();
		expect(d.session.prompts[0][1]).toMatchObject({ expandPromptTemplates: false });
	});

	it('a provider failure is read off the message, a timeout aborts the session — both a manual pick', async () => {
		const failed = answering(() => {
			void failed.session.finish('', 'provider exploded');
		});
		expect(await classifyProposal(ITEM, failed)).toMatchObject({ profile: null, error: 'provider exploded' });

		const hanging = answering(
			() =>
				new Promise<void>(() => {
					/* never answers */
				})
		);
		const p = await classifyProposal(ITEM, { ...hanging, timeoutMs: 20 });
		expect(p).toMatchObject({ profile: null, error: expect.stringContaining('did not answer') });
		expect(hanging.session.aborted).toBe(1);
		expect(hanging.session.dispose).toHaveBeenCalled();
	});

	it('a session that cannot be created is a manual pick, never a throw', async () => {
		const p = await classifyProposal(ITEM, { ...notReady, isReady: async () => true });
		expect(p).toMatchObject({ profile: null, error: 'must not be called' });
	});
});

describe('kickProposal', () => {
	it('remembers the result and joins a second call while the first is out', async () => {
		clearProposals();
		const d = freshDb();
		const item = createWorkItem({ title: ITEM.title, spec: ITEM.spec }, d);
		let release!: () => void;
		const gate = new Promise<void>((r) => (release = r));
		let created = 0;
		const deps: ClassifyDeps = {
			createSession: async () => {
				created++;
				const s = new FakePiSession();
				s.run = async () => {
					await gate;
					s.finish('{"profile":"chore"}');
				};
				return s as unknown as PiSessionLike;
			},
			isReady: async () => true,
			notAuthenticatedMessage: 'x'
		};
		const first = kickProposal(item, deps);
		const second = kickProposal(item, deps);
		expect(first).toBe(second);
		await vi.waitFor(() => expect(created).toBe(1));
		release();
		expect(await first).toMatchObject({ profile: 'chore' });
		clearProposals();
	});
});
