import { describe, expect, it } from 'vitest';
import { composeSpecFields, deriveTitle, fieldLines } from '$lib/spec-fields';

// The filing form's structured spec (2026-12-08): Goal / Requirements / Criteria compose into
// the item's spec as markdown sections — the shape the demo items ship in and the shape an LLM
// reads to suggest a title and description later.

describe('composeSpecFields', () => {
	it('composes the three sections in order, requirements and criteria as bullets', () => {
		const spec = composeSpecFields({
			goal: 'bump() counts up',
			requirements: 'bump() increments count by one\ntest.js passes without changes',
			criteria: 'npm test prints "demo tests pass"'
		});
		expect(spec).toBe(
			'## Goal\nbump() counts up\n\n## Requirements\n- bump() increments count by one\n- test.js passes without changes\n\n## Criteria\n- npm test prints "demo tests pass"'
		);
	});

	it('drops empty sections instead of printing headers with nothing under them', () => {
		expect(composeSpecFields({ goal: 'ship it', requirements: '', criteria: '' })).toBe('## Goal\nship it');
	});

	it('normalizes bullet lines: dashes the person typed are kept as bullets, not doubled', () => {
		const spec = composeSpecFields({ goal: 'g', requirements: '- first\n* second\n\nthird', criteria: '' });
		expect(spec).toContain('- first');
		expect(spec).toContain('- second');
		expect(spec).toContain('- third');
		expect(spec).not.toContain('-- first');
	});
});

describe('fieldLines', () => {
	it('splits, strips dash/asterisk/bullet prefixes, drops empties', () => {
		expect(fieldLines('- a\n* b\n• c\n\nd')).toEqual(['a', 'b', 'c', 'd']);
		expect(fieldLines('')).toEqual([]);
	});
});

describe('deriveTitle — the placeholder title from the goal', () => {
	it('takes the first sentence, first twelve words', () => {
		expect(deriveTitle('The demo counter counts down. Fix it.')).toBe('The demo counter counts down');
	});

	it('clips long goals and names the untitled', () => {
		const long = 'x'.repeat(100);
		expect(deriveTitle(long)).toMatch(/…$/);
		expect(deriveTitle('   ')).toBe('Untitled work');
	});
});
