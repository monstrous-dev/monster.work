import { describe, expect, it } from 'vitest';
import { freshDb } from './testing';
import { createWorkItem, startRun } from './workitems';
import {
	MAX_CONCURRENT_DEFAULT,
	MAX_CONCURRENT_KEY,
	MAX_CONCURRENT_MAX,
	MAX_CONCURRENT_MIN,
	canStartAnotherRun,
	capRefusalMessage,
	getMaxConcurrentRuns,
	parseMaxConcurrent,
	runningRunCount,
	setMaxConcurrentRuns
} from './run-limits';

// ——— The concurrency cap (2026-12-09): one run owns the tree unless the person says otherwise ———
// The bug this guards: five clusters ran at once on one working tree because the manual run route
// never asked the processor's single-slot rule. Both paths now ask these same functions.

const SPEC = 'A spec that is long enough for the intake contract.';

describe('parseMaxConcurrent', () => {
	it('accepts whole numbers inside the range — as a number or a stored string', () => {
		expect(parseMaxConcurrent(1)).toBe(1);
		expect(parseMaxConcurrent(2)).toBe(2);
		expect(parseMaxConcurrent(MAX_CONCURRENT_MAX)).toBe(MAX_CONCURRENT_MAX);
		expect(parseMaxConcurrent('3')).toBe(3);
	});

	it('refuses everything else: fractions, zero, out of range, junk, empty', () => {
		for (const bad of [0, -1, 1.5, MAX_CONCURRENT_MAX + 1, 'two', '', null, undefined, {}, []]) {
			expect(parseMaxConcurrent(bad)).toBeNull();
		}
	});
});

describe('getMaxConcurrentRuns / setMaxConcurrentRuns', () => {
	it('defaults to one run when nothing is stored', () => {
		const d = freshDb();
		expect(getMaxConcurrentRuns(d)).toBe(MAX_CONCURRENT_DEFAULT);
		expect(MAX_CONCURRENT_DEFAULT).toBe(MAX_CONCURRENT_MIN);
	});

	it('round-trips a stored value, and rewrites it in place', () => {
		const d = freshDb();
		expect(setMaxConcurrentRuns(2, d)).toBe(2);
		expect(getMaxConcurrentRuns(d)).toBe(2);
		expect(setMaxConcurrentRuns(3, d)).toBe(3);
		expect(getMaxConcurrentRuns(d)).toBe(3);
		// one row, not one per write
		const n = d.prepare('SELECT COUNT(*) AS n FROM settings WHERE key = ?').get(MAX_CONCURRENT_KEY) as { n: number };
		expect(n.n).toBe(1);
	});

	it('ignores an invalid write and keeps the value in force', () => {
		const d = freshDb();
		setMaxConcurrentRuns(2, d);
		expect(setMaxConcurrentRuns(99, d)).toBe(2);
		expect(getMaxConcurrentRuns(d)).toBe(2);
	});

	it('falls back to the default when the stored value is corrupt', () => {
		const d = freshDb();
		d.prepare('INSERT INTO settings (key, value) VALUES (?, ?)').run(MAX_CONCURRENT_KEY, 'not-a-number');
		expect(getMaxConcurrentRuns(d)).toBe(MAX_CONCURRENT_DEFAULT);
	});
});

describe('runningRunCount / canStartAnotherRun', () => {
	it('counts only runs that hold a slot (status running)', () => {
		const d = freshDb();
		expect(runningRunCount(d)).toBe(0);
		const a = createWorkItem({ title: 'One', spec: SPEC, targetProject: 'E:/repo' }, d);
		startRun(a.id, d);
		expect(runningRunCount(d)).toBe(1);
	});

	it('refuses a second start while the default one-slot cap is full', () => {
		const d = freshDb();
		const a = createWorkItem({ title: 'One', spec: SPEC, targetProject: 'E:/repo' }, d);
		startRun(a.id, d);
		expect(canStartAnotherRun(d)).toBe(false);
		expect(capRefusalMessage(d)).toContain('Settings → Runtime');
	});

	it('allows a second start when the person raises the cap to two', () => {
		const d = freshDb();
		const a = createWorkItem({ title: 'One', spec: SPEC, targetProject: 'E:/repo' }, d);
		startRun(a.id, d);
		setMaxConcurrentRuns(2, d);
		expect(canStartAnotherRun(d)).toBe(true);
		const b = createWorkItem({ title: 'Two', spec: SPEC, targetProject: 'E:/repo' }, d);
		startRun(b.id, d);
		expect(runningRunCount(d)).toBe(2);
		expect(canStartAnotherRun(d)).toBe(false);
	});

	it('frees a slot when a run settles', () => {
		const d = freshDb();
		const a = createWorkItem({ title: 'One', spec: SPEC, targetProject: 'E:/repo' }, d);
		startRun(a.id, d);
		expect(canStartAnotherRun(d)).toBe(false);
		d.prepare("UPDATE runs SET status = 'done'").run();
		expect(canStartAnotherRun(d)).toBe(true);
	});
});
