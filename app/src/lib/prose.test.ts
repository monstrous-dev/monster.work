import { describe, expect, it } from 'vitest';
import { cleanProse, feedHeadline, isProse, recapSectionSentence, recapSentence } from '$lib/prose';

// The render-time safety net for the feed (gauntlet r4, C5): the strings below are the ones the
// round-3 critic read off the feed, verbatim.

describe('feedHeadline — a feed row never prints a payload', () => {
	it('a worker envelope ("run #8 failed: nt":{"type":"text"…") reads as the kind\'s own plain sentence', () => {
		const line = feedHeadline('failed', 'run #8 failed: nt":{"type":"text","text":"<script lang=\\"ts\\">\\n\\ti…');
		expect(line).toBe('Run failed — open the item for the receipt');
		expect(line).not.toMatch(/[{}<>"]/);
	});

	it('a trailing "Config: <path>" is stripped — it is a place, not prose', () => {
		const line = feedHeadline('passed', 'run #11 passed — ✓ Preflight checks passed Provider override: pi (all agents) Starting eternal-falcon-60 Config: C:\\Users\\PTW\\monster.w…');
		expect(line).toBe('run #11 passed — ✓ Preflight checks passed Provider override: pi (all agents) Starting eternal-falcon-60');
		expect(line).not.toContain('Config');
	});

	it('a milestone that is prose stays as it was written', () => {
		expect(feedHeadline('failed', 'run #10 failed: timed out after 20 min')).toBe('run #10 failed: timed out after 20 min');
		expect(feedHeadline('note', 'E2E: stale failed run from the pre-fix ENOENT; kept as evidence.')).toBe(
			'E2E: stale failed run from the pre-fix ENOENT; kept as evidence.'
		);
		expect(feedHeadline('awaiting-approval', 'delivery pr awaits your approval — run #7 passed')).toBe(
			'delivery pr awaits your approval — run #7 passed'
		);
	});

	it('every kind has its own fallback; a missing text uses it too', () => {
		for (const kind of ['passed', 'failed', 'awaiting-approval', 'node-passed', 'node-rejected', 'repair', 'note'] as const) {
			const line = feedHeadline(kind, 'C:\\Users\\PTW\\AppData\\Roaming\\npm\\node_modules\\x.js');
			expect(line, kind).toMatch(/open the item/);
			expect(line).not.toMatch(/[\\<>"]/);
		}
		expect(feedHeadline('note', null)).toBe('A note — open the item to read it');
	});

	it('isProse is the judge the feed and the ledger share', () => {
		expect(isProse('timed out after 20 min')).toBe(true);
		expect(isProse('C:\\Users\\PTW\\monster.work')).toBe(false);
		expect(isProse('{"type":"text"}')).toBe(false);
		expect(cleanProse('{"content":[{"type":"text","text":"Error: ENOENT: no such file, open C:\\\\x\\\\y"}]}')).toBeNull();
	});
});

describe('recapSentence — the board done rows one-line recap', () => {
	it('skips the echoed Source prompt section and takes the first real sentence of Where we are', () => {
		const recap =
			'## Source prompt\nAdd a favicon to the remote-analytics-site matching the header brand mark.\n\n## Where we are\nRun #37 is marked failed, even though the validator approved the completed favicon work.\n\n## Next step\nRe-run the item.';
		expect(recapSentence(recap)).toBe('Run #37 is marked failed, even though the validator approved the completed favicon work.');
	});

	it('accepts a bullet from the Shorthand section as the sentence', () => {
		const recap = '## Source prompt\nblah blah\n\n## Shorthand update\n- **What was done:** favicon.svg created and linked from all five pages.';
		expect(recapSentence(recap)).toBe('What was done: favicon.svg created and linked from all five pages.');
	});

	it('answers null for headings-only or markup-only recaps, and never returns a heading', () => {
		expect(recapSentence('## Source prompt\nsome spec line')).toBeNull();
		expect(recapSentence('## Source prompt\n## Where we are\n')).toBeNull();
		expect(recapSentence(null)).toBeNull();
		expect(recapSentence('')).toBeNull();
	});
});

describe('recapSectionSentence — one named recap section, one sentence', () => {
	const recap =
		'## Where we are\nRun #9 failed with an error mid-run; nothing was delivered.\n\n## Next step\nRe-run the item so the worker can explore the chief page, then implement the button.';

	it('reads the Next step section when asked for it', () => {
		expect(recapSectionSentence(recap, /^Next step\b/i)).toBe(
			'Re-run the item so the worker can explore the chief page, then implement the button.'
		);
	});

	it('answers null when the section is absent, empty or not prose', () => {
		expect(recapSectionSentence(recap, /^Shorthand update\b/i)).toBeNull();
		expect(recapSectionSentence('## Next step\n## Where we are\n', /^Next step\b/i)).toBeNull();
		expect(recapSectionSentence(null, /^Next step\b/i)).toBeNull();
	});

	it('strips bullet markers and emphasis like recapSentence does', () => {
		const bulleted = '## Next step\n- **Retry:** the cluster, under the same ceiling.';
		expect(recapSectionSentence(bulleted, /^Next step\b/i)).toBe('Retry: the cluster, under the same ceiling.');
	});
});
