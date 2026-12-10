import type { DatabaseSync } from 'node:sqlite';
import { afterEach, describe, expect, it, vi, type Mock } from 'vitest';
import {
	RECAP_TIMEOUT_MS,
	RECAP_WORD_BUDGET,
	collectFacts,
	describeDuration,
	deterministicRecap,
	generateRecap,
	normalizeRecap,
	recapRequest,
	recapSystemPrompt,
	writeRecapForRun,
	type RecapFacts
} from '$lib/server/recap';
import {
	createWorkItem,
	finishRun,
	getRun,
	getWorkItemByPublicId,
	softDeleteWorkItem,
	startRun
} from '$lib/server/workitems';
import { FakePiSession, freshDb } from '$lib/server/testing';
import type { RunSummary } from '$lib/types';

// ——— the hamster-notes run recap (ADR-0014): ledger facts in, template-checked card out ———
// Every generateRecap / writeRecapForRun test injects its deps — the pi default is never built.

const HEADINGS = ['## Source prompt', '## Where we are', '## Shorthand update', '## Next step'];

const VALID = [
	'## Source prompt',
	'Fix the Safari login submit bug.',
	'',
	'## Where we are',
	'Run #1 passed; the fix is in the target project.',
	'',
	'## Shorthand update',
	'- **What was done:** fixed the submit handler.',
	'- **How it was done:** regression test + fix, verified by both reviews.',
	'- **Why it was done:** the reported defect broke login for Safari users.',
	'',
	'## Next step',
	'Review the summary report in the target project.'
].join('\n');

const FACTS: RecapFacts = {
	publicId: 'pub-1',
	title: 'Fix the login button',
	ask: 'The login button never submits on Safari 17. Make it submit and verify with a unit test.',
	profile: 'bugfix',
	targetProject: 'E:/monster.work/app',
	runId: 1,
	runStatus: 'done',
	summary: 'fixed the submit handler; test added',
	error: null,
	startedAt: '2026-12-02T10:00:00.000Z',
	finishedAt: '2026-12-02T10:03:05.000Z',
	deliveryLevel: 'leave-local'
};

const inOrder = (text: string): boolean => {
	const at = HEADINGS.map((h) => text.indexOf(h));
	return at.every((v) => v >= 0) && at.every((v, i) => i === 0 || v > at[i - 1]);
};

/** A session that answers with `text` once prompted; an errorMessage makes it a failed reply. */
function answering(text: string, errorMessage?: string): FakePiSession {
	const s = new FakePiSession();
	s.run = () => s.finish(text, errorMessage);
	return s;
}

interface TestDeps {
	createSession: Mock<() => Promise<FakePiSession>>;
	isReady: Mock<() => Promise<boolean>>;
	/** Every session the factory produced, so a test can check each one was disposed. */
	sessions: FakePiSession[];
}

/** Deps over a session factory. */
function deps(factory: () => FakePiSession | Promise<FakePiSession>, ready = true): TestDeps {
	const sessions: FakePiSession[] = [];
	return {
		sessions,
		createSession: vi.fn(async () => {
			const s = await factory();
			sessions.push(s);
			return s;
		}),
		isReady: vi.fn(async () => ready)
	};
}

afterEach(() => {
	vi.useRealTimers();
});

describe('recapSystemPrompt / recapRequest', () => {
	it('names all four headings in order and states the rules', () => {
		const prompt = recapSystemPrompt();
		const at = HEADINGS.map((h) => prompt.indexOf(h));
		expect(at.every((v) => v >= 0)).toBe(true);
		expect(at).toEqual([...at].sort((a, b) => a - b));
		expect(prompt).toContain('at most 200 words');
		expect(prompt).toContain('no code fences');
		expect(prompt).toContain('- **What was done:**');
		expect(prompt).not.toContain('pub-1'); // static — nothing about any one run
	});

	it('carries the facts as labelled lines and ends with the instruction', () => {
		const req = recapRequest(FACTS);
		expect(req).toContain('Item: Fix the login button (pub-1)');
		expect(req).toContain(`Ask: ${FACTS.ask}`);
		expect(req).toContain('Profile: bugfix');
		expect(req).toContain('Target project: E:/monster.work/app');
		expect(req).toContain('Run #1 outcome: done');
		expect(req).toContain('Summary: fixed the submit handler; test added');
		expect(req).toContain('Duration: 3m 05s');
		expect(req).toContain('Delivery level: leave-local');
		expect(req.endsWith('Write the recap now.')).toBe(true);
		// the error rides the outcome; the blanks read in words
		const failed: RecapFacts = {
			...FACTS,
			runStatus: 'failed',
			error: 'node build failed',
			profile: null,
			targetProject: null,
			summary: null
		};
		expect(recapRequest(failed)).toContain('Run #1 outcome: failed (error: node build failed)');
		expect(recapRequest(failed)).toContain('Profile: default');
		expect(recapRequest(failed)).toContain('Target project: (none');
		expect(recapRequest(failed)).toContain('Summary: (none)');
	});

	it('describeDuration reads the ledger timestamps and says nothing when it cannot', () => {
		expect(describeDuration('2026-12-02T10:00:00.000Z', '2026-12-02T10:00:45.000Z')).toBe('45s');
		expect(describeDuration('2026-12-02T10:00:00.000Z', '2026-12-02T10:03:05.000Z')).toBe('3m 05s');
		expect(describeDuration('2026-12-02T10:00:00.000Z', '2026-12-02T11:02:00.000Z')).toBe('1h 02m');
		expect(describeDuration('2026-12-02T10:00:00.000Z', null)).toBeNull();
		expect(describeDuration('nonsense', '2026-12-02T10:00:45.000Z')).toBeNull();
	});
});

describe('normalizeRecap', () => {
	it('accepts a clean card, and strips code fences plus a preamble', () => {
		expect(normalizeRecap(VALID)).toBe(VALID);
		const fenced = normalizeRecap('```markdown\n' + VALID + '\n```');
		expect(fenced?.startsWith('## Source prompt')).toBe(true);
		expect(fenced).not.toContain('```');
		expect(normalizeRecap(`Sure! Here is the recap:\n\n${VALID}`)?.startsWith('## Source prompt')).toBe(true);
		expect(normalizeRecap(`  ${VALID}\n`)).toBe(VALID);
	});

	it('rejects a missing heading, an out-of-order one, and empty text', () => {
		expect(normalizeRecap('## Source prompt\nonly one section')).toBeNull();
		const swapped = VALID.replace(
			/## Where we are[\s\S]*?## Shorthand update/,
			'## Shorthand update\nx\n\n## Where we are\ny'
		);
		expect(normalizeRecap(swapped)).toBeNull();
		expect(normalizeRecap('I wrote a lovely free-form paragraph instead.')).toBeNull();
		expect(normalizeRecap('')).toBeNull();
	});

	it('trims over-budget text to the budget plus an ellipsis, and keeps a tail under budget', () => {
		const clipped = normalizeRecap(`${VALID}\n${'word '.repeat(500)}`)!;
		expect(clipped.startsWith('## Source prompt')).toBe(true);
		expect(clipped.split(/\s+/).filter(Boolean).length).toBeLessThanOrEqual(RECAP_WORD_BUDGET + 1);
		expect(clipped.endsWith('…')).toBe(true);
		expect(normalizeRecap(`${VALID}\n\nfree-form tail text is tolerated`)).toContain(
			'free-form tail text is tolerated'
		);
	});
});

describe('deterministicRecap', () => {
	it('is on template for a passed leave-local run, from the facts alone', () => {
		const recap = deterministicRecap(FACTS);
		expect(inOrder(recap)).toBe(true);
		expect(recap).toContain('Fix the login button — The login button never submits on Safari 17. Make it submit');
		expect(recap).toContain('Run #1 passed and the item is done.');
		expect(recap).toContain('- **What was done:** one zeroshot cluster run at leave-local delivery in 3m 05s.');
		expect(recap).toContain('- **How it was done:** bugfix profile on E:/monster.work/app.');
		expect(recap).toContain('- **Why it was done:** The login button never submits on Safari 17.'); // the ask's first sentence
		expect(recap).toContain('Nothing left to do — drop a note if something was learned.');
		expect(recap.split(/\s+/).filter(Boolean).length).toBeLessThanOrEqual(RECAP_WORD_BUDGET);
	});

	it('says the warning out loud on a settlement-miss pass — never a clean-looking pass (AC1/AC3)', () => {
		const warned = deterministicRecap({
			...FACTS,
			summary: 'Work verified in the run trace; the cluster settled without its closing JSON result block.',
			warning:
				'settled without the closing JSON result block (structured_output_invalid) — classified as a pass with a warning because the run trace shows the work verified'
		});
		expect(inOrder(warned)).toBe(true);
		expect(warned).toContain('Run #1 passed with a warning — settled without the closing JSON result block');
	});

	it('tells a pass awaiting delivery, a paused run and a failure apart — each with its next step', () => {
		const push = deterministicRecap({ ...FACTS, deliveryLevel: 'push' });
		expect(push).toContain('Run #1 passed; the push delivery waits for your approval.');
		expect(push).toContain('Approve or reject the delivery on the item page.');
		const paused = deterministicRecap({ ...FACTS, runStatus: 'review', error: 'the run paused for a review' });
		expect(inOrder(paused)).toBe(true);
		expect(paused).toContain('Run #1 paused for a review (the run paused for a review).');
		expect(paused).toContain('Approve or reject the delivery on the item page.');
		const failed = deterministicRecap({ ...FACTS, runStatus: 'failed', error: 'node build failed' });
		expect(inOrder(failed)).toBe(true);
		expect(failed).toContain('Run #1 failed: node build failed.');
		expect(failed).toContain('Read the failure reason on the item page, then run it again or file a follow-up.');
	});

	it('reads the blanks in words: no profile, no target, no clock, an unpunctuated ask', () => {
		const recap = deterministicRecap({
			...FACTS,
			profile: null,
			targetProject: null,
			finishedAt: null,
			ask: 'Fix v1.2 now\nand nothing else'
		});
		expect(recap).toContain("- **How it was done:** zeroshot's default config on the app home.");
		expect(recap).toContain('- **What was done:** one zeroshot cluster run at leave-local delivery.');
		expect(recap).toContain('- **Why it was done:** Fix v1.2 now'); // no sentence end — the first line
	});
});

describe('generateRecap', () => {
	it("returns the model's on-template card with source 'model' — one literal prompt, the session disposed", async () => {
		const d = deps(() => answering(VALID));
		const o = await generateRecap(FACTS, d);
		expect(o).toEqual({ recap: VALID, source: 'model' });
		expect(d.createSession).toHaveBeenCalledTimes(1);
		expect(d.sessions[0].prompts).toEqual([[recapRequest(FACTS), { expandPromptTemplates: false }]]);
		expect(d.sessions[0].dispose).toHaveBeenCalledTimes(1);
	});

	it("falls back with source 'fallback' when the session is off-template twice — asked twice, each disposed", async () => {
		const d = deps(() => answering('I wrote a lovely free-form paragraph instead.'));
		const o = await generateRecap(FACTS, d);
		expect(o).toEqual({ recap: deterministicRecap(FACTS), source: 'fallback' });
		expect(d.createSession).toHaveBeenCalledTimes(2);
		expect(d.sessions).toHaveLength(2);
		expect(d.sessions.map((s) => s.dispose.mock.calls.length)).toEqual([1, 1]);
	});

	it('skips the model when isReady is false — no session, the fallback', async () => {
		const d = deps(() => answering(VALID), false);
		const o = await generateRecap(FACTS, d);
		expect(o).toEqual({ recap: deterministicRecap(FACTS), source: 'fallback' });
		expect(d.createSession).not.toHaveBeenCalled();
	});

	it('counts a failed assistant reply and a session factory that throws as misses — and never throws', async () => {
		const failed = deps(() => answering('', 'Provider stopped with: 401 unauthorized'));
		expect((await generateRecap(FACTS, failed, { maxAttempts: 1 })).source).toBe('fallback');
		expect(failed.sessions[0].dispose).toHaveBeenCalledTimes(1);
		const broken = deps(() => {
			throw new Error('pi-agent/settings.json is unusable');
		});
		await expect(generateRecap(FACTS, broken)).resolves.toMatchObject({ source: 'fallback' });
		expect(broken.createSession).toHaveBeenCalledTimes(2);
	});

	it('gives up on a reply that never comes: the session is aborted and disposed, the fallback wins', async () => {
		vi.useFakeTimers();
		const s = new FakePiSession();
		s.run = () => new Promise<void>(() => {}); // never answers
		const d = deps(() => s);
		const pending = generateRecap(FACTS, d, { maxAttempts: 1 });
		for (let i = 0; i < 50 && !s.calls.includes('prompt'); i++) await Promise.resolve();
		expect(s.calls).toContain('prompt');
		await vi.advanceTimersByTimeAsync(RECAP_TIMEOUT_MS);
		expect(await pending).toMatchObject({ source: 'fallback' });
		expect(s.aborted).toBe(1);
		expect(s.dispose).toHaveBeenCalledTimes(1);
	});
});

describe('collectFacts', () => {
	const run: RunSummary = {
		id: 7,
		workItemId: 3,
		runId: 'flaming-falcon-53',
		status: 'done',
		summary: 'cluster complete',
		error: null,
		startedAt: FACTS.startedAt,
		finishedAt: FACTS.finishedAt,
		receipt: null,
		usage: null,
		artifactPath: null
	};

	it("carries the receipt's settlement warning into the facts", () => {
		const warned = collectFacts(
			{
				publicId: 'pub-9',
				title: 'Fix the login button',
				spec: 'x',
				profile: null,
				targetProject: null,
				deliveryLevel: 'leave-local'
			},
			{ ...run, receipt: { runId: 'silent-river-39', warning: 'settled without the closing JSON result block' } }
		);
		expect(warned.warning).toBe('settled without the closing JSON result block');
		expect(
			collectFacts(
				{
					publicId: 'pub-9',
					title: 'Fix the login button',
					spec: 'x',
					profile: null,
					targetProject: null,
					deliveryLevel: 'leave-local'
				},
				run
			).warning
		).toBeNull();
	});

	it('boils the item and the run down to the facts, the ask trimmed to 1200 characters', () => {
		const facts = collectFacts(
			{
				publicId: 'pub-9',
				title: 'Fix the login button',
				spec: `  ${'x'.repeat(1500)}  `,
				profile: 'bugfix',
				targetProject: null,
				deliveryLevel: 'leave-local'
			},
			run
		);
		expect(facts.ask).toHaveLength(1200);
		expect(facts).toMatchObject({
			publicId: 'pub-9',
			runId: 7,
			runStatus: 'done',
			summary: 'cluster complete',
			startedAt: FACTS.startedAt,
			finishedAt: FACTS.finishedAt
		});
	});

	it('refuses a run that is still running', () => {
		const running: RunSummary = { ...run, status: 'running', finishedAt: null };
		const item = {
			publicId: 'pub-1',
			title: 'Fix the login button',
			spec: FACTS.ask,
			profile: FACTS.profile,
			targetProject: FACTS.targetProject,
			deliveryLevel: FACTS.deliveryLevel
		};
		expect(() => collectFacts(item, running)).toThrow(/nothing to recap yet/);
	});
});

describe('writeRecapForRun', () => {
	/** A classified item whose first run is started, then settled with the given outcome. */
	function settledRun(d: DatabaseSync, outcome: 'done' | 'failed' | 'review' = 'done') {
		const item = createWorkItem(
			{ title: 'Fix the login button', spec: FACTS.ask, profile: 'bugfix', targetProject: 'E:/monster.work/app' },
			d
		);
		const run = startRun(item.id, d);
		finishRun(
			run.id,
			{
				status: outcome,
				runId: outcome === 'failed' ? null : 'flaming-falcon-53',
				receipt: outcome === 'failed' ? { error: 'node build failed' } : { summary: 'cluster complete' }
			},
			d
		);
		return { item, runId: run.id, run: getRun(run.id, d)! };
	}

	it("stores the model's card on the item via setRecap and returns it, with deps injected", async () => {
		const d = freshDb();
		const { item, runId } = settledRun(d);
		const dd = deps(() => answering(VALID));
		expect(await writeRecapForRun(runId, d, dd)).toBe(VALID);
		expect(getWorkItemByPublicId(item.publicId, d)?.recap).toBe(VALID);
		expect(dd.createSession).toHaveBeenCalledTimes(1);
	});

	it('writes the deterministic card when the model is off — for a failed run too, its reason on the card', async () => {
		const d = freshDb();
		const { item, runId, run } = settledRun(d, 'failed');
		const recap = await writeRecapForRun(
			runId,
			d,
			deps(() => answering('nope'), false)
		);
		expect(recap).toBe(deterministicRecap(collectFacts(item, run)));
		expect(recap).toContain(`Run #${runId} failed: node build failed.`);
		expect(getWorkItemByPublicId(item.publicId, d)?.recap).toBe(recap);
	});

	it('returns null for a running run and a missing run — nothing is written, no session is made', async () => {
		const d = freshDb();
		const item = createWorkItem({ title: 'Still going', spec: FACTS.ask }, d);
		const run = startRun(item.id, d);
		const dd = deps(() => answering(VALID));
		expect(await writeRecapForRun(run.id, d, dd)).toBeNull();
		expect(await writeRecapForRun(9999, d, dd)).toBeNull();
		expect(getWorkItemByPublicId(item.publicId, d)?.recap).toBeNull();
		expect(dd.createSession).not.toHaveBeenCalled();
	});

	it('still writes for a closed (soft-deleted) item — the row is there', async () => {
		const d = freshDb();
		const { item, runId } = settledRun(d);
		softDeleteWorkItem(item.publicId, d);
		expect(getWorkItemByPublicId(item.publicId, d)).toBeNull();
		expect(
			await writeRecapForRun(
				runId,
				d,
				deps(() => answering(VALID))
			)
		).toBe(VALID);
		expect((d.prepare('SELECT recap FROM work_items WHERE id = ?').get(item.id) as { recap: string }).recap).toBe(
			VALID
		);
	});

	it('never throws when the session factory throws — the fallback is stored', async () => {
		const d = freshDb();
		const { item, runId } = settledRun(d);
		const dd = deps(() => {
			throw new Error('pi is down');
		});
		await expect(writeRecapForRun(runId, d, dd)).resolves.toContain('## Source prompt');
		expect(getWorkItemByPublicId(item.publicId, d)?.recap).toContain(`Run #${runId} passed and the item is done.`);
	});
});
