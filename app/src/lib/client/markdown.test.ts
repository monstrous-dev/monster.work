import { describe, expect, it } from 'vitest';
import { chipHtml, renderInline, renderLite, splitStatus, splitTitle, withoutSection } from '$lib/client/markdown';

// The one renderer of model output. Everything is escaped first; markup is only ever built from
// escaped text — so these tests are the security contract for every {@html} in the app.

const esc = (s: string) => s; // renderInline takes already-escaped text

describe('renderLite — safety', () => {
	it('neutralises raw HTML in a reply', () => {
		const out = renderLite('<script>alert(1)</script> and <img src=x onerror=alert(1)>');
		expect(out).not.toContain('<script');
		expect(out).not.toContain('<img');
		expect(out).toContain('&lt;script&gt;');
		expect(out).toContain('&lt;img');
	});

	it('keeps code fences as text, never as markup', () => {
		const out = renderLite('```\n<b>bold?</b>\n```');
		expect(out).toContain('<pre><code>&lt;b&gt;bold?&lt;/b&gt;</code></pre>');
	});

	it('does not produce links from javascript: or data: schemes', () => {
		const out = renderLite('click [here](javascript:alert(1)) and [x](data:text/html,y)');
		expect(out).not.toContain('href="javascript');
		expect(out).not.toContain('href="data:');
		expect(out).toContain('[here](javascript:alert(1))');
	});
});

describe('renderLite — the grammar', () => {
	it('renders paragraphs, bold, italic and inline code', () => {
		const out = renderLite('Plain **bold** *it* `code`');
		expect(out).toBe('<p>Plain <strong>bold</strong> <em>it</em> <code>code</code></p>');
	});

	it('renders lists and headings', () => {
		const out = renderLite('## Title\n\n- one\n- two');
		expect(out).toContain('<h5 class="lite-h"><span class="lite-h-title">Title</span></h5>');
		expect(out).toContain('<ul>');
		expect(out.match(/<li /g)).toHaveLength(2);
	});

	it('links bare /work/<id> references with the base prepended', () => {
		const out = renderLite('Filed it: /work/3f2a9c1d-7b1e-4c3a-9d2e-aaaaaaaaaaaa done', '/base');
		expect(out).toContain('href="/base/work/3f2a9c1d-7b1e-4c3a-9d2e-aaaaaaaaaaaa"');
		expect(out).toContain('item 3f2a9c1d</a>');
	});

	it('links markdown links with http(s) and root-relative hrefs only', () => {
		expect(renderLite('[a](https://x.dev/y)')).toContain('href="https://x.dev/y"');
		expect(renderLite('[b](/inbox)')).toContain('href="/inbox"');
		expect(renderLite('[c](ftp://x)')).not.toContain('href=');
	});

	it('blank lines split paragraphs', () => {
		expect(renderLite('a\n\nb')).toBe('<p>a</p><p>b</p>');
	});
});

describe('renderLite — the heading recipe (R1)', () => {
	it('a strong-only paragraph is a heading block, with the count in muted mono and the colon dropped', () => {
		const out = renderLite('Intro.\n\n**Needs your decision (3):**\n\n1. **First** — failed');
		expect(out).toContain(
			'<h5 class="lite-h"><span class="lite-h-title">Needs your decision <span class="lite-h-count">(3)</span></span></h5>'
		);
		expect(out).not.toContain('<p><strong>Needs your decision');
	});

	it('a ## or ### line is the same heading block', () => {
		expect(renderLite('### No action needed')).toContain(
			'<h5 class="lite-h"><span class="lite-h-title">No action needed</span></h5>'
		);
		expect(renderLite('## Where we are\nbody')).toContain(
			'<h5 class="lite-h"><span class="lite-h-title">Where we are</span></h5><p>body</p>'
		);
	});

	it('keeps a count that sits mid-title, and strips a trailing colon', () => {
		const out = renderLite('**Clear decisions for you (3) — failed runs, retry or drop:**');
		expect(out).toContain(
			'<span class="lite-h-title">Clear decisions for you <span class="lite-h-count">(3)</span> — failed runs, retry or drop</span>'
		);
		expect(out).not.toContain('drop:</span>');
	});

	it('is not fooled by a paragraph that merely starts bold', () => {
		const out = renderLite('**Bold** and more words');
		expect(out).toBe('<p><strong>Bold</strong> and more words</p>');
		expect(out).not.toContain('lite-h');
	});
});

describe('renderLite — the row grid (R3)', () => {
	it('splits a row on the first " — ": the title in its column, the clause in the status column, the full words in title', () => {
		const out = renderLite('1. **First** — *failed* (run-failed).');
		// the title attribute carries the plain words, never the markdown marks
		expect(out).toContain('<li class="lite-row" title="First — failed (run-failed).">');
		expect(out).toContain('<span class="lite-row-title"><strong>First</strong></span>');
		expect(out).toContain('<span class="lite-row-status">');
		expect(out).toContain(
			'<span class="ui-badge ui-badge-tag"><span class="ui-dot ui-dot-danger" aria-hidden="true"></span>failed</span>'
		);
		expect(out).toContain('<span class="lite-row-note" title="(run-failed).">(run-failed).</span>');
	});

	it("maps the conductor's words to the inbox chip recipes: failed red, awaiting amber, done the check, running solid ink", () => {
		expect(chipHtml('failed')).toContain('ui-dot-danger');
		expect(chipHtml('Failed')).toContain('>failed</span>');
		expect(chipHtml('awaiting')).toContain('ui-dot-warn');
		expect(chipHtml('classifying-stalled')).toBe('<span class="ui-badge ui-badge-tag">classifying-stalled</span>');
		expect(chipHtml('done')).toContain('<svg class="ui-mark"');
		expect(chipHtml('running')).toBe('<span class="ui-badge ui-badge-default">running</span>');
		expect(chipHtml('needs a refactor')).toBeNull();
	});

	it('a done or dropped row recedes; a failed one stays ink', () => {
		expect(renderLite('1. **A** — done')).toContain('<li class="lite-row is-done"');
		expect(renderLite('- **B** — *dropped*, closed last week')).toContain('<li class="lite-row is-done"');
		expect(renderLite('1. **C** — *failed*')).toContain('<li class="lite-row" title=');
	});

	it('finds the status word after a link segment, and keeps the link in the note', () => {
		const id = '3f2a9c1d-7b1e-4c3a-9d2e-aaaaaaaaaaaa';
		const out = renderLite(`1. **First** — [/work/${id}](/work/${id}) — classifying. Needs your pick.`, '', () => null);
		expect(out).toContain('<span class="ui-badge ui-badge-tag">classifying</span>');
		expect(out).toContain(`href="/work/${id}"`);
		expect(out).toContain('. Needs your pick.');
	});

	it('a clause that is not a status is muted text, never a chip', () => {
		const out = renderLite('1. **X** — needs a refactor of the parser before it can run');
		expect(out).not.toContain('ui-badge');
		expect(out).toContain('<span class="lite-row-note" title="needs a refactor of the parser before it can run">');
	});

	it('a row without a dash is just a title', () => {
		const out = renderLite('- E2E approval gate check');
		expect(out).toContain(
			'<span class="lite-row-title">E2E approval gate check</span><span class="lite-row-status"></span>'
		);
	});

	it('splits after a bold title that carries a dash of its own, and drops a dangling italic marker (the round-3 reply)', () => {
		const out = renderLite(
			'2. **LeonTycoon round-12 #3 — lighting night aerial de-band** — *classifying-stalled, unread*.'
		);
		expect(out).toContain(
			'<span class="lite-row-title"><strong>LeonTycoon round-12 #3 — lighting night aerial de-band</strong></span>'
		);
		expect(out).toContain('<span class="ui-badge ui-badge-tag">classifying-stalled</span>');
		expect(out).toContain('<span class="lite-row-note" title="unread.">unread.</span>');
		expect(out).not.toContain('**');
		expect(splitTitle('**A — B** — failed')?.title).toBe('**A — B**');
		expect(splitTitle('**A** — failed')?.clause).toBe('failed');
		expect(splitTitle('A — B')).toEqual({ title: 'A', clause: 'B' });
		// an unclosed bold is never split
		expect(splitTitle('**A — *failed*')).toBeNull();
	});

	it('drops the one dangling italic marker and keeps a later bold pair intact (the "Proposal:" clause)', () => {
		expect(splitStatus('classifying, needs-pick*. Proposal: **bugfix → leon-tycoon**. Approve or reject.')).toEqual({
			word: 'classifying',
			note: 'needs-pick. Proposal: **bugfix → leon-tycoon**. Approve or reject.'
		});
		// the opener before the first word after the chip was consumed with the comma, so its closer
		// dangles; the later *drop* pair stays for renderInline to italicise
		expect(splitStatus('failed, *retry* or *drop*')).toEqual({ word: 'failed', note: 'retry or *drop*' });
	});

	it('splitStatus reports the word and the rest', () => {
		expect(splitStatus('*classifying-stalled*, no active proposal')).toEqual({
			word: 'classifying-stalled',
			note: 'no active proposal'
		});
		expect(splitStatus('awaiting your approval — run #7 passed')).toEqual({
			word: 'awaiting',
			note: 'your approval — run #7 passed'
		});
		expect(splitStatus('nothing known here')).toEqual({ word: null, note: 'nothing known here' });
	});
});

describe('renderInline', () => {
	it('does not style inside inline code', () => {
		expect(renderInline(esc('`**not bold**`'), '')).toBe('<code>**not bold**</code>');
	});
});

describe("renderLite — ordered lists (the conductor's numbered replies)", () => {
	it('renders 1. items as an ordered list of rows', () => {
		const out = renderLite(
			'Two items:\n\n1. **First** — /work/3f2a9c1d-7b1e-4c3a-9d2e-aaaaaaaaaaaa — classifying\n2. **Second** — failed'
		);
		expect(out).toContain('<ol>');
		expect(out.match(/<li class="lite-row"/g)).toHaveLength(2);
		expect(out).toContain('<span class="lite-row-title"><strong>First</strong></span>');
	});

	it('switches between ordered and unordered lists without merging them', () => {
		const out = renderLite('- a\n- b\n\n1. c');
		expect(out).toContain('<ul>');
		expect(out).toContain('<li class="lite-row" title="a">');
		expect(out.indexOf('</ul>')).toBeLessThan(out.indexOf('<ol>'));
		expect(out).toContain('<li class="lite-row" title="c">');
	});

	it('continues one list across blank lines — "1. a\n\n1. b" is one ol, counters run on (2026-12-09)', () => {
		const out = renderLite('1. **a** — classifying\n\n1. **b** — failed\n\n1. **c** — review');
		expect(out.match(/<ol>/g)).toHaveLength(1);
		expect(out.match(/<li class="lite-row"/g)).toHaveLength(3);
		expect(out.indexOf('title="a — classifying"')).toBeLessThan(out.indexOf('title="b — failed"'));
		expect(out.indexOf('title="b — failed"')).toBeLessThan(out.indexOf('title="c — review"'));
	});

	it('closes the list when a paragraph follows, and the paragraph keeps its place in the order', () => {
		const out = renderLite('1. **a** — classifying\n\nSome paragraph.\n\n1. **b** — failed');
		expect(out.match(/<ol>/g)).toHaveLength(2);
		const firstListEnd = out.indexOf('</ol>');
		const para = out.indexOf('<p>Some paragraph.</p>');
		const secondList = out.indexOf('<ol>', firstListEnd);
		expect(firstListEnd).toBeLessThan(para);
		expect(para).toBeLessThan(secondList);
	});

	it('renders a slug link as a quiet id when the title is named just before', () => {
		const id = '3f2a9c1d-7b1e-4c3a-9d2e-aaaaaaaaaaaa';
		const titleOf = (x: string) => (x === id ? 'Port Midday' : null);
		const out = renderLite(`**Port Midday** — [/work/${id}](/work/${id}) — failed`, '', titleOf);
		expect(out).toContain(`>3f2a9c1d</a>`);
		expect(out).not.toContain('>Port Midday</a>');
	});

	it('collapses the title-as-link-text row form too — "**Title** ([Title](/work/id))" (2026-12-09)', () => {
		const id = '3f2a9c1d-7b1e-4c3a-9d2e-aaaaaaaaaaaa';
		const titleOf = (x: string) => (x === id ? 'A friendly CLI banner for the demo scripts' : null);
		const out = renderLite(
			`**A friendly CLI banner for the demo scripts** ([A friendly CLI banner for the demo scripts](/work/${id})) — failed`,
			'',
			titleOf
		);
		expect(out).toContain(`>3f2a9c1d</a>`);
		expect(out).not.toContain('>A friendly CLI banner for the demo scripts</a>');
	});

	it('keeps a first-mention title link whole — nothing names the item before it', () => {
		const id = '3f2a9c1d-7b1e-4c3a-9d2e-aaaaaaaaaaaa';
		const titleOf = (x: string) => (x === id ? 'Port Midday' : null);
		const out = renderLite(`Open [Port Midday](/work/${id}) when it passes`, '', titleOf);
		expect(out).toContain('>Port Midday</a>');
		expect(out).not.toContain(`>3f2a9c1d</a>`);
	});

	it('collapses a bare id in parens after the title — "**Title** (/work/id)" (2026-12-09)', () => {
		const id = '3f2a9c1d-7b1e-4c3a-9d2e-aaaaaaaaaaaa';
		const titleOf = (x: string) => (x === id ? 'A friendly CLI banner for the demo scripts' : null);
		const out = renderLite(`1. **A friendly CLI banner for the demo scripts** (/work/${id}) — failed`, '', titleOf);
		expect(out).toContain('(<a href="/work/3f2a9c1d-7b1e-4c3a-9d2e-aaaaaaaaaaaa" title="Open the item">3f2a9c1d</a>)');
		expect(out).not.toContain('banner</a>');
	});

	it('resolves a first-mention bare id to the item title — nothing names it before', () => {
		const id = '3f2a9c1d-7b1e-4c3a-9d2e-aaaaaaaaaaaa';
		const titleOf = (x: string) => (x === id ? 'Port Midday' : null);
		const out = renderLite(`Open /work/${id} when it passes`, '', titleOf);
		expect(out).toContain('>Port Midday</a>');
	});

	it('still collapses when the row shortened the title — a 24-char prefix is enough (2026-12-09)', () => {
		const id = '3f2a9c1d-7b1e-4c3a-9d2e-aaaaaaaaaaaa';
		const titleOf = (x: string) =>
			x === id ? 'Fix line chart legend/tick label overlap (gauntlet piece: label overlap)' : null;
		const out = renderLite(
			`**Fix line chart legend/tick label overlap** ([/work/${id}](/work/${id})) — failed`,
			'',
			titleOf
		);
		expect(out).toContain(`>3f2a9c1d</a>`);
		expect(out).not.toContain('>Fix line chart legend/tick label overlap (gauntlet piece: label overlap)</a>');
	});
});

describe('renderLite — the ignore-list folds (the work outshouts it)', () => {
	const reply = (heading: string) =>
		`No change — 14 items:\n\n**Needs your decision (3):**\n\n1. **First** — classifying. Needs your pick.\n\n${heading}\n\n1. E2E approval gate check\n2. E2E parity check\n3. Deliver me too`;

	it('folds a "need nothing" section into one collapsed line with the count, and keeps the heading inside', () => {
		const out = renderLite(reply('**Need nothing from you (11, all dropped/closed):**'));
		expect(out).toContain('<details class="lite-fold"><summary>3 items need nothing');
		expect(out).not.toContain('<details open');
		expect(out).toContain('<span class="fold-show">show</span>');
		expect(out).toContain('Need nothing from you');
		// the folded list is inside the details, after its heading; the decision rows stay outside it
		expect(out.indexOf('Needs your decision')).toBeLessThan(out.indexOf('<details'));
		expect(out.indexOf('<details')).toBeLessThan(out.indexOf('E2E approval gate check'));
		expect(out.match(/<ol>/g)).toHaveLength(2);
	});

	it('reads "no action" and "closed" headings the same way', () => {
		expect(renderLite(reply('### No action needed'))).toContain('3 items need nothing');
		expect(renderLite(reply('**Closed (11)**'))).toContain('3 items need nothing');
		expect(renderLite(reply('**In the classifier, nothing for you to pick right now (5):**'))).toContain(
			'3 items need nothing'
		);
	});

	it('leaves a section that needs the person unfolded', () => {
		const out = renderLite(reply('**Needs your decision (3):**'));
		expect(out).not.toContain('<details');
		expect(out).toContain(
			'<ol><li class="lite-row" title="First — classifying. Needs your pick."><span class="lite-row-title"><strong>First</strong></span>'
		);
	});

	it('folds every sibling up to the next heading — a paragraph between the heading and its list included', () => {
		const out = renderLite(
			'**Need nothing from you:**\n\nThese are closed.\n\n1. a\n2. b\n\n**Needs your decision (1):**\n\n1. c'
		);
		expect(out.indexOf('<details')).toBeLessThan(out.indexOf('These are closed'));
		expect(out.indexOf('These are closed')).toBeLessThan(out.indexOf('2. b'.replace('2. b', 'b</span>')));
		expect(out.indexOf('<details')).toBeLessThan(out.indexOf('Needs your decision'));
		// the next heading closes the fold: the decision row stays outside it
		expect(out.indexOf('</details>')).toBeLessThan(out.indexOf('Needs your decision'));
		expect(out.match(/<li /g)).toHaveLength(3);
	});

	it('folds a run-on paragraph of titles and counts them from the heading', () => {
		const out = renderLite(
			'**Need nothing from you (12):**\n\n10-20. E2E approval gate check, E2E parity check (final), Deliver me too — all dropped/closed.\n\nYour only actionable items are the three failed runs.'
		);
		expect(out).toContain(
			'<details class="lite-fold"><summary>12 items need nothing — <span class="fold-show">show</span>'
		);
		expect(out).toContain('E2E approval gate check');
		expect(out.indexOf('E2E approval gate check')).toBeLessThan(out.indexOf('</details>'));
		// the rule is literal: every sibling up to the next heading — a trailing paragraph without a
		// heading of its own is folded too (the conductor closes a section with its next heading)
		expect(out.indexOf('Your only actionable items')).toBeGreaterThan(out.indexOf('E2E approval gate check'));
		expect(out.indexOf('Your only actionable items')).toBeLessThan(out.indexOf('</details>'));
		expect(out.match(/<details/g)).toHaveLength(1);
		expect(out.endsWith('</details>')).toBe(true);
	});

	it('counts a list by its rows and a run-on paragraph by the heading, never by a stale heading number over a list', () => {
		expect(renderLite('**Need nothing from you (11):**\n\n- a\n- b\n- c')).toContain('3 items need nothing');
		// a heading alone, no list: the heading's own count, and never "0 items"
		expect(renderLite('### Closed (4)')).toContain('<details class="lite-fold"><summary>4 items need nothing');
		expect(renderLite('**No action needed:**')).toContain('<details class="lite-fold"><summary>1 item needs nothing');
	});

	it('says one item in the singular', () => {
		expect(renderLite('**Need nothing:**\n\n- only one')).toContain('1 item needs nothing');
	});
});

describe('withoutSection — the recap drops "Source prompt" (the SPEC card is right there)', () => {
	const recap = [
		'## Source prompt',
		'The ask, condensed.',
		'',
		'## Where we are',
		'Run #10 failed: it timed out.',
		'',
		'## Shorthand update',
		'- **What was done:** a run',
		''
	].join('\n');

	it('cuts the named section up to the next heading and keeps the rest', () => {
		expect(withoutSection(recap, 'Source prompt')).toBe(
			[
				'## Where we are',
				'Run #10 failed: it timed out.',
				'',
				'## Shorthand update',
				'- **What was done:** a run',
				''
			].join('\n')
		);
	});

	it('also matches the bold-paragraph spelling, with or without a colon; an absent name changes nothing', () => {
		expect(withoutSection('**Source prompt:**\nask\n\n**Where we are**\nhere', 'Source prompt')).toBe(
			'**Where we are**\nhere'
		);
		expect(withoutSection('## Next step\nlater', 'Source prompt')).toBe('## Next step\nlater');
	});

	it('a section in the middle leaves no double blank line behind', () => {
		expect(withoutSection('## Where we are\na\n\n## Source prompt\nb\n\n## Next step\nc', 'Source prompt')).toBe(
			'## Where we are\na\n\n## Next step\nc'
		);
	});
});
