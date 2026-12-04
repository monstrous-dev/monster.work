import { describe, expect, it } from 'vitest';
import { renderInline, renderLite } from '$lib/client/markdown';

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
		expect(out).toContain('<h4>Title</h4>');
		expect(out).toContain('<ul><li>one</li><li>two</li></ul>');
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

describe('renderInline', () => {
	it('does not style inside inline code', () => {
		expect(renderInline(esc('`**not bold**`'), '')).toBe('<code>**not bold**</code>');
	});
});

describe('renderLite — ordered lists (the conductor\'s numbered replies)', () => {
	it('renders 1. items as an ordered list of rows', () => {
		const out = renderLite('Two items:\n\n1. **First** — /work/3f2a9c1d-7b1e-4c3a-9d2e-aaaaaaaaaaaa — classifying\n2. **Second** — failed');
		expect(out).toContain('<ol>');
		expect(out.match(/<li>/g)).toHaveLength(2);
		expect(out).toContain('<strong>First</strong>');
	});

	it('switches between ordered and unordered lists without merging them', () => {
		const out = renderLite('- a\n- b\n\n1. c');
		expect(out).toContain('<ul><li>a</li><li>b</li></ul>');
		expect(out).toContain('<ol><li>c</li></ol>');
	});

	it('renders a slug link as a quiet id when the title is named just before', () => {
		const id = '3f2a9c1d-7b1e-4c3a-9d2e-aaaaaaaaaaaa';
		const titleOf = (x: string) => (x === id ? 'Port Midday' : null);
		const out = renderLite(`**Port Midday** — [/work/${id}](/work/${id}) — failed`, '', titleOf);
		expect(out).toContain(`>3f2a9c1d</a>`);
		expect(out).not.toContain('>Port Midday</a>');
	});
});
