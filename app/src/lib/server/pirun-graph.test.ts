import { describe, expect, it } from 'vitest';
import {
	approvalPrompt,
	BREVITY_CONTRACT,
	entryNodeOf,
	GraphWalker,
	parseVerdict,
	REVIEWER_SYSTEM_PROMPT,
	reviewerPrompt,
	scriptCommand,
	tailOf,
	workerTaskPrompt
} from './pirun-graph';
import type { GraphEdge, GraphNode, GraphSpec } from './graphspec';

// ——— The graph walker's pure core ———
// No sessions, no database: the scheduler's join/repair/cap semantics, the verdict parser and
// the prompt builders, each pinned as data so the executor (pirun.ts) stays a thin shell.

const seedShape = (single = false): GraphSpec => ({
	nodes: (
		[
			{ key: 'build', kind: 'worker', title: 'Do the work' },
			{ key: 'review-acceptance', kind: 'reviewer', title: 'Acceptance review' },
			...(single ? [] : [{ key: 'review-code', kind: 'reviewer', title: 'Code review' }]),
			{ key: 'approve', kind: 'approval', title: 'Approval gate' },
			{ key: 'deliver', kind: 'delivery', title: 'Deliver' }
		] as GraphNode[]
	),
	edges: (
		[
			{ from: 'build', to: 'review-acceptance' },
			...(single
				? []
				: [{ from: 'build', to: 'review-code' }]),
			{ from: 'review-acceptance', to: 'approve', on: 'pass' },
			{ from: 'review-acceptance', to: 'build', on: 'reject' },
			...(single
				? []
				: [
						{ from: 'review-code', to: 'approve', on: 'pass' },
						{ from: 'review-code', to: 'build', on: 'reject' }
					]),
			{ from: 'approve', to: 'deliver', on: 'pass' }
		] as GraphEdge[]
	),
	bounds: { maxRepairLoops: 2 },
	delivery: 'leave-local'
});

describe('parseVerdict', () => {
	it('reads the last literal PASS/REJECT line, case-insensitive', () => {
		expect(parseVerdict('reasoning\nPASS')).toBe('PASS');
		expect(parseVerdict('PASS\nreason one\nREJECT')).toBe('REJECT');
		expect(parseVerdict('looks fine\n\npass\n')).toBe('PASS');
		expect(parseVerdict('REJECT')).toBe('REJECT');
	});

	it('returns null when no line is a bare verdict (fail-closed upstream)', () => {
		expect(parseVerdict('all good, ship it')).toBeNull();
		expect(parseVerdict('PASS: everything checks out')).toBeNull(); // not a bare line
		expect(parseVerdict('')).toBeNull();
		expect(parseVerdict(null)).toBeNull();
	});
});

describe('entryNodeOf', () => {
	it('prefers the node with no incoming edges; falls back to the document-order first node', () => {
		expect(entryNodeOf(seedShape()).key).toBe('build'); // the seed's build node has reject in-edges, so the first node wins
		const dag: GraphSpec = {
			nodes: [
				{ key: 'a', kind: 'worker', title: 'A' },
				{ key: 'b', kind: 'worker', title: 'B' }
			],
			edges: [{ from: 'b', to: 'a' }],
			bounds: { maxRepairLoops: 2 },
			delivery: 'leave-local'
		};
		expect(entryNodeOf(dag).key).toBe('b'); // genuinely has no in-edges
	});
});

describe('GraphWalker — the seed routing', () => {
	it('starts at the entry node and fans worker completions out to both reviewers', () => {
		const w = new GraphWalker(seedShape());
		expect(w.start()).toEqual(['build']);
		w.trackExecution(w.node('build'));
		expect(w.advance(w.node('build'), 'pass')).toEqual(['review-acceptance', 'review-code']);
	});

	it('joins the approval gate on BOTH pass edges; one pass alone fires nothing', () => {
		const w = new GraphWalker(seedShape());
		w.start();
		w.advance(w.node('build'), 'pass');
		expect(w.advance(w.node('review-acceptance'), 'pass', { verdict: 'PASS' })).toEqual([]);
		expect(w.advance(w.node('review-code'), 'pass', { verdict: 'PASS' })).toEqual(['approve']);
	});

	it('routes a rejection back to the worker immediately (repair sink), counting loops', () => {
		const w = new GraphWalker(seedShape());
		w.start();
		w.trackExecution(w.node('build'));
		w.advance(w.node('build'), 'pass');
		expect(w.loops).toBe(0);
		expect(w.advance(w.node('review-code'), 'reject', { verdict: 'REJECT' })).toEqual(['build']);
		w.trackExecution(w.node('build'));
		expect(w.loops).toBe(1);
		expect(w.capped).toBe(false);
		w.trackExecution(w.node('build'));
		expect(w.loops).toBe(2);
		expect(w.capped).toBe(true);
	});

	it('labels edges fire only on their outcome; unlabeled edges always fire', () => {
		const w = new GraphWalker(seedShape());
		w.start();
		const fired = w.advance(w.node('build'), 'pass');
		// build's out-edges are unlabeled — both reviewers run; the approve reject-edges never fire on a pass
		expect(fired).toEqual(['review-acceptance', 'review-code']);
	});

	it('repairFeedback quotes the rejections verbatim and orders the fix', () => {
		const w = new GraphWalker(seedShape());
		w.start();
		w.advance(w.node('build'), 'pass');
		w.advance(w.node('review-acceptance'), 'reject', { verdict: 'REJECT — the login flow regressed' });
		w.advance(w.node('review-code'), 'reject', { verdict: 'missing regression test' });
		const feedback = w.repairFeedback();
		expect(feedback).toContain('- REJECT — the login flow regressed');
		expect(feedback).toContain('- missing regression test');
		expect(feedback).toContain('Fix the issues and re-run your checks.');
	});

	it('forcedAdvanceNote names the loop count and the rejections', () => {
		const w = new GraphWalker(seedShape());
		w.start();
		w.trackExecution(w.node('build'));
		w.advance(w.node('build'), 'pass');
		w.advance(w.node('review-code'), 'reject', { verdict: 'exit 3' });
		w.trackExecution(w.node('build'));
		w.trackExecution(w.node('build'));
		expect(w.capped).toBe(true);
		expect(w.forcedAdvanceNote()).toBe('forced advance after 2 repair loops; rejections: exit 3');
	});

	it('serializes the walk state the receipt persists', () => {
		const w = new GraphWalker(seedShape(), { workerSessionId: 'sess-w', workerSessionFile: '/x/w.jsonl' });
		w.start();
		w.advance(w.node('build'), 'pass', { sessionFile: '/x/w.jsonl' });
		expect(w.state.workerSessionId).toBe('sess-w');
		expect(w.state.outcomes).toHaveLength(1);
		expect(w.state.outcomes[0]).toMatchObject({ key: 'build', kind: 'worker', label: 'pass', loops: 0 });
	});
});

describe('GraphWalker — a custom non-seed graph walks the same way', () => {
	const chain: GraphSpec = {
		nodes: [
			{ key: 'make', kind: 'worker', title: 'Make' },
			{ key: 'probe', kind: 'script', title: 'Probe' },
			{ key: 'judge', kind: 'reviewer', title: 'Judge' },
			{ key: 'end', kind: 'delivery', title: 'End' }
		],
		edges: [
			{ from: 'make', to: 'probe' },
			{ from: 'probe', to: 'make', on: 'reject' },
			{ from: 'probe', to: 'judge' },
			{ from: 'judge', to: 'end' }
		],
		bounds: { maxRepairLoops: 3 },
		delivery: 'leave-local'
	};

	it('worker → script → reviewer → delivery with a repair edge back to the worker', () => {
		const w = new GraphWalker(chain);
		expect(w.start()).toEqual(['make']);
		expect(w.advance(w.node('make'), 'pass')).toEqual(['probe']);
		expect(w.advance(w.node('probe'), 'pass', { exitCode: 0 })).toEqual(['judge']);
		expect(w.advance(w.node('judge'), 'pass', { verdict: 'PASS' })).toEqual(['end']);
		expect(w.advance(w.node('end'), 'pass')).toEqual([]);
		expect(w.state.outcomes.map((o) => o.key)).toEqual(['make', 'probe', 'judge', 'end']);
	});
});

describe('prompt builders', () => {
	it('workerTaskPrompt: the node instructions, plus the repair block on re-entry', () => {
		const node = { key: 'build', kind: 'worker' as const, title: 'Fix the bug', instructions: 'Reproduce and fix.' };
		expect(workerTaskPrompt(node, null)).toContain('== TASK: Fix the bug ==');
		expect(workerTaskPrompt(node, null)).toContain('Reproduce and fix.');
		const repair = workerTaskPrompt(node, { loop: 1, max: 2, feedback: '- REJECT\n\nFix the issues and re-run your checks.' });
		expect(repair).toContain('== REPAIR REQUEST (repair loop 1 of 2) ==');
		expect(repair).toContain('Fix the issues and re-run your checks.');
	});

	it('reviewerPrompt carries the instructions, the diff and the work item', () => {
		const node = { key: 'review-code', kind: 'reviewer' as const, title: 'Code review', instructions: 'Review the diff.' };
		const prompt = reviewerPrompt(node, 'diff --git a/x b/x', { title: 'T', spec: 'S' });
		expect(prompt).toContain('== REVIEW: Code review ==');
		expect(prompt).toContain('diff --git a/x b/x');
		expect(prompt).toContain('# T');
	});

	it('approvalPrompt lists the worker report, verdicts and notes', () => {
		const w = new GraphWalker(seedShape());
		w.start();
		w.advance(w.node('build'), 'pass');
		w.advance(w.node('review-acceptance'), 'pass', { verdict: 'PASS' });
		w.advance(w.node('review-code'), 'pass', { verdict: 'PASS' });
		w.state.notes.push('forced advance');
		const prompt = approvalPrompt(w, 'Approval gate', 'worker report text');
		expect(prompt).toContain('approval gate (Approval gate)');
		expect(prompt).toContain('worker report text');
		expect(prompt).toContain('review-acceptance: PASS');
		expect(prompt).toContain('Note: forced advance');
	});

	it('the brevity contracts say what they must', () => {
		expect(BREVITY_CONTRACT).toContain('## What changed');
		expect(BREVITY_CONTRACT).toContain('## Verified how');
		expect(BREVITY_CONTRACT).toContain('## Notes');
		expect(REVIEWER_SYSTEM_PROMPT).toContain("'PASS' or 'REJECT'");
		expect(REVIEWER_SYSTEM_PROMPT).toContain('at most three one-line reasons');
	});
});

describe('scriptCommand + tailOf', () => {
	it('takes the first non-empty line, fences stripped, capped at 500 chars', () => {
		expect(scriptCommand('npm test')).toBe('npm test');
		expect(scriptCommand('```sh\nnode -e process.exit(0)\n--comment\n```')).toBe('node -e process.exit(0)');
		expect(scriptCommand('prose line one\nnpm run lint')).toBe('prose line one');
		expect(scriptCommand('')).toBe('');
		expect(scriptCommand(null)).toBe('');
		expect(scriptCommand('x'.repeat(600))).toHaveLength(500);
	});

	it('tailOf keeps the last n characters, trimmed', () => {
		expect(tailOf('abcdef', 3)).toBe('def');
		expect(tailOf('  hi  ')).toBe('hi');
		expect(tailOf('', 10)).toBe('');
	});
});
