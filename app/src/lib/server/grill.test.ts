import { describe, expect, it, vi, type Mock } from 'vitest';
import { ChatError } from '$lib/server/chat';
import { extractJsonArray, grillSpec, GrillInput, GrillQuestions, type GrillDeps } from '$lib/server/grill';
import { FakePiSession } from '$lib/server/testing';
import { PI_NOT_AUTHENTICATED } from '$lib/types';

// ——— "Grill it first": a short-lived session turns a rough request into 3–5 questions ———

const SPEC = 'The login button never submits on Safari 17. Make it submit and verify with a unit test.';

interface TestDeps extends GrillDeps {
	createSession: Mock<() => Promise<FakePiSession>>;
}

function deps(
	session: FakePiSession | null,
	ready = true,
	extra: Partial<Omit<GrillDeps, 'createSession'>> = {}
): TestDeps {
	return {
		createSession: vi.fn(async () => {
			if (!session) throw new Error('no session');
			return session;
		}),
		isReady: async () => ready,
		notAuthenticatedMessage: 'pi is not authenticated — test',
		...extra
	};
}

/** A session that answers with `text` once prompted. */
function answering(text: string, errorMessage?: string): FakePiSession {
	const s = new FakePiSession();
	s.run = () => s.finish(text, errorMessage);
	return s;
}

const QUESTIONS = [
	'Which Safari versions?',
	'What is the expected behaviour after a click?',
	'Is there an existing test to extend?'
];

describe('validation', () => {
	it('takes a spec of 10–20 000 characters and an optional title', () => {
		expect(GrillInput.safeParse({ spec: SPEC }).success).toBe(true);
		expect(GrillInput.safeParse({ spec: SPEC, title: '  Login  ' }).data?.title).toBe('Login');
		expect(GrillInput.safeParse({ spec: 'too short' }).success).toBe(false);
		expect(GrillInput.safeParse({ spec: 'x'.repeat(20_001) }).success).toBe(false);
	});

	it('400 for an empty, short or non-object body, the field named first — and no session is created', async () => {
		const dd = deps(answering('[]'));
		for (const body of [undefined, null, 'text', {}, { spec: 'too short' }]) {
			const o = await grillSpec(body, dd);
			expect(o).toMatchObject({ ok: false, status: 400 });
			if (o.ok) return;
			expect(o.error).not.toBe('');
		}
		expect(await grillSpec({ spec: 'short' }, dd)).toMatchObject({ error: expect.stringMatching(/^spec: /) });
		expect(dd.createSession).not.toHaveBeenCalled();
	});

	it('3–5 non-empty questions, nothing else', () => {
		expect(GrillQuestions.safeParse(QUESTIONS).success).toBe(true);
		expect(GrillQuestions.safeParse(QUESTIONS.slice(0, 2)).success).toBe(false);
		expect(GrillQuestions.safeParse([...QUESTIONS, 'a', 'b', 'c']).success).toBe(false);
		expect(GrillQuestions.safeParse(['ok', '', 'fine']).success).toBe(false);
	});
});

describe('extractJsonArray', () => {
	const parse = (text: string) => GrillQuestions.safeParse(extractJsonArray(text)).success;

	it('finds the array inside a bare answer, a code fence, or a line of prose', () => {
		expect(parse(JSON.stringify(QUESTIONS))).toBe(true);
		expect(parse('```json\n' + JSON.stringify(QUESTIONS) + '\n```')).toBe(true);
		expect(parse('Here you go:\n' + JSON.stringify(QUESTIONS) + '\nHope that helps.')).toBe(true);
	});

	it('gives up on no array at all or a broken one', () => {
		expect(extractJsonArray('no json here')).toBeUndefined();
		expect(extractJsonArray('[ "unterminated ]')).toBeUndefined();
	});
});

describe('grillSpec', () => {
	it('asks pi with the title and the spec, literally, and returns the questions', async () => {
		const s = answering('```json\n' + JSON.stringify(QUESTIONS) + '\n```');
		const dd = deps(s);
		const o = await grillSpec({ title: 'Fix login', spec: `  ${SPEC}\n` }, dd);
		expect(o).toEqual({ ok: true, questions: QUESTIONS });
		expect(dd.createSession).toHaveBeenCalledTimes(1);
		expect(s.prompts).toEqual([[`Title: Fix login\n\n${SPEC}`, { expandPromptTemplates: false }]]);
		expect(s.dispose).toHaveBeenCalledTimes(1);
	});

	it('503 with a code when pi has no credentials — no session, nothing disposed', async () => {
		const dd = deps(null, false);
		expect(await grillSpec({ spec: SPEC }, dd)).toEqual({
			ok: false,
			status: 503,
			error: 'pi is not authenticated — test',
			code: PI_NOT_AUTHENTICATED
		});
		expect(dd.createSession).not.toHaveBeenCalled();
	});

	it('a session that cannot be created passes its status and code through', async () => {
		const dd = deps(null);
		dd.createSession = vi.fn(async () => {
			throw new ChatError(500, 'pi-agent/settings.json is unusable');
		});
		expect(await grillSpec({ spec: SPEC }, dd)).toEqual({
			ok: false,
			status: 500,
			error: 'pi-agent/settings.json is unusable'
		});
	});

	it('502 when the answer is not 3–5 questions — with the reason pi recorded, when there is one', async () => {
		expect(await grillSpec({ spec: SPEC }, deps(answering('I would rather not.')))).toMatchObject({
			ok: false,
			status: 502,
			error: expect.stringContaining('3–5 questions')
		});
		expect(
			await grillSpec({ spec: SPEC }, deps(answering('', 'Provider stopped with: 401 unauthorized')))
		).toMatchObject({
			ok: false,
			status: 502,
			error: 'Provider stopped with: 401 unauthorized'
		});
	});

	it('502 when the prompt itself rejects, and the session is disposed either way', async () => {
		const s = new FakePiSession();
		s.run = () => {
			throw new Error('No API key found for anthropic.');
		};
		expect(await grillSpec({ spec: SPEC }, deps(s))).toMatchObject({
			ok: false,
			status: 502,
			error: 'No API key found for anthropic.'
		});
		expect(s.dispose).toHaveBeenCalledTimes(1);
	});

	it('gives up after the timeout: the session is aborted and disposed', async () => {
		const s = new FakePiSession();
		let release!: () => void;
		s.run = async () => {
			await new Promise<void>((r) => (release = r));
			s.finish(JSON.stringify(QUESTIONS));
		};
		const o = await grillSpec({ spec: SPEC }, deps(s, true, { timeoutMs: 20 }));
		expect(o).toMatchObject({ ok: false, status: 504, error: expect.stringContaining('within 0 s') });
		expect(s.aborted).toBe(1);
		expect(s.dispose).toHaveBeenCalledTimes(1);
		release();
	});

	it('passes the SFE tool context into the session suffix and the user prompt (tool off asks SFE)', async () => {
		const s = answering(JSON.stringify(QUESTIONS));
		const dd = deps(s, true, {
			sfe: () => ({
				enabled: false,
				instruction: 'The SFE composition tool is OFF: ask which Surface, Core Feature and Entity.',
				context: 'Target project: demo\nSurfaces: Inbox, Home'
			})
		});
		const o = await grillSpec({ title: 'Fix login', spec: SPEC, targetProject: 'demo' }, dd);
		expect(o).toEqual({ ok: true, questions: QUESTIONS });
		expect(dd.createSession).toHaveBeenCalledWith(
			'The SFE composition tool is OFF: ask which Surface, Core Feature and Entity.'
		);
		const [prompt, opts] = s.prompts[0];
		expect(prompt).toContain(`Title: Fix login\n\n${SPEC}`);
		expect(prompt).toContain('Target project: demo');
		expect(prompt).toContain('Surfaces: Inbox, Home');
		expect(opts).toEqual({ expandPromptTemplates: false });
	});

	it('tool on: the instruction says SFE is auto-assigned and no SFE question is asked', async () => {
		const s = answering(JSON.stringify(QUESTIONS));
		const dd = deps(s, true, {
			sfe: () => ({
				enabled: true,
				instruction: 'Do NOT ask which surface, feature or entity the work belongs to.',
				context: ''
			})
		});
		await grillSpec({ spec: SPEC, targetProject: 'demo' }, dd);
		expect(dd.createSession).toHaveBeenCalledWith('Do NOT ask which surface, feature or entity the work belongs to.');
		expect(s.prompts[0][0]).toBe(SPEC);
	});
});
