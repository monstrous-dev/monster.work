import { describe, expect, it } from 'vitest';
import { isWorkingOn, processorLine } from '$lib/client/processor-line';
import type { HarnessInfo, ProcessorState } from '$lib/types';

// One vocabulary for "is it working?" — the inbox header and the RUNS card read the same line.

const proc = (over: Partial<ProcessorState> = {}): ProcessorState => ({
	started: true,
	active: false,
	currentPublicId: null,
	currentTitle: null,
	phase: null,
	queueDepth: 0,
	startedAt: null,
	lastTickAt: null,
	ticks: 0,
	lastError: null,
	...over
});
const harness = (processor: ProcessorState): Pick<HarnessInfo, 'processor' | 'liveRuns'> => ({ processor, liveRuns: [] });

describe('processorLine — names WHAT works', () => {
	it('says nothing until the harness answered', () => {
		expect(processorLine(null)).toBeNull();
	});

	it('the classifier on an item → "Classifying <title>…"; the header counts, the row keeps the title', () => {
		const line = processorLine(harness(proc({ active: true, phase: 'classifying', currentPublicId: 'a1', currentTitle: 'leon-tycoon round-13 #1', queueDepth: 3 })));
		expect(line).toMatchObject({ state: 'classifying', verb: 'Classifying', publicId: 'a1', waiting: 3, text: 'Classifying leon-tycoon round-13 #1…', head: 'Classifying 1 · 3 waiting' });
		expect(isWorkingOn(line, 'a1')).toBe(true);
		expect(isWorkingOn(line, 'b2')).toBe(false);
	});

	it('"Running <title>…" only while a zeroshot run is live — never for a classification', () => {
		const line = processorLine(harness(proc({ active: true, phase: 'running', currentPublicId: 'r', currentTitle: 'Night sky fix' })));
		expect(line).toMatchObject({ state: 'running', verb: 'Running', text: 'Running Night sky fix…', head: 'Running 1' });
		expect(processorLine(harness(proc({ active: true, phase: 'classifying', currentTitle: 'x' })))?.text).not.toMatch(/^Running/);
	});

	it('idle → "Queue clear", or the count still waiting; off → "nothing starts on its own"', () => {
		expect(processorLine(harness(proc()))).toMatchObject({ state: 'idle', text: 'Queue clear', head: 'Queue clear', verb: null });
		expect(processorLine(harness(proc({ queueDepth: 4 })))?.text).toBe('4 queued');
		expect(processorLine(harness(proc({ started: false, queueDepth: 2 })))).toMatchObject({ state: 'off', text: 'nothing starts on its own', waiting: 2 });
	});

	it('a title the state does not carry is looked up on the board; with neither, the verb alone', () => {
		const items = [{ publicId: 'a1', title: 'From the board' }];
		expect(processorLine(harness(proc({ active: true, phase: 'classifying', currentPublicId: 'a1', currentTitle: null })), items)?.text).toBe('Classifying From the board…');
		expect(processorLine(harness(proc({ active: true, phase: 'classifying', currentPublicId: 'zz', currentTitle: '  ' })), items)?.text).toBe('Classifying…');
	});
});
