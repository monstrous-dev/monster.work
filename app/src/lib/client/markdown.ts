// Markdown-lite for assistant replies: everything is HTML-escaped FIRST, then a small inline and
// block grammar is applied to the escaped text — so the markup this returns can only ever be built
// from text that was already neutralised. Never pass untrusted raw HTML through here and never
// render model output any other way.

import { statusBadge, type Tone } from '$lib/components/ui/tones';

function esc(s: string): string {
	return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** The app's base path (SvelteKit `$app/paths` `base`; empty locally, set under the hosted SPA). */
export type PathBase = string;

/** A root-relative app path with the base prepended — `/work/x` under base `/b` becomes `/b/work/x`. */
function withBase(p: string, base: PathBase): string {
	return `${base.replace(/\/+$/, '')}${p}`;
}

/** A safe href: only http(s), or a root-relative app path that starts with the resolved base. */
function safeHref(href: string): string | null {
	const t = href.trim();
	if (/^https?:\/\//i.test(t)) return esc(t);
	if (t.startsWith('/')) return esc(t);
	return null;
}

/** Inline: `code`, **bold**, *italic*, [text](href), and bare /work/<id> references. */
export function renderInline(
	escaped: string,
	base: PathBase,
	label = 'item',
	titleOf?: (id: string) => string | null
): string {
	let out = escaped;
	// Inline code first, stashed behind placeholders no later pass can touch, restored at the end.
	const stashes: string[] = [];
	out = out.replace(/`([^`\n]+)`/g, (_m, c: string) => {
		// a bare filesystem path is a place, not code — say it in prose (the folder's name)
		const isPath = /^([A-Za-z]:[\\/]|~\/|\.\.?\/|\/)[^\s]*$/.test(c);
		const shown = isPath
			? `<span class="lite-path">${esc(c.split(/[\\/]/).filter(Boolean).pop() ?? c)}</span>`
			: `<code>${c}</code>`;
		stashes.push(shown);
		return `\u0000${stashes.length - 1}\u0000`;
	});
	out = out.replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>');
	out = out.replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,!?:;]|$)/g, '$1<em>$2</em>');
	// The conductor writes "**Title** — [/work/<id>](/work/<id>)". Resolving the slug to the title
	// would repeat the bold title right before it, so the link resolves to a quiet short id instead;
	// when nothing names the item nearby, the slug resolves to the title.
	const namedJustBefore = new RegExp(`<strong>([^<]+)</strong>[^<]{0,8}$`);
	out = out.replace(/\[([^\]\n]+)\]\(([^)\s]+)\)/g, (m, text: string, href: string, offset: number) => {
		const h = safeHref(href);
		if (h === null) return m;
		const slug = /^\/?work\/([A-Za-z0-9-]+)/.exec(href);
		if (!slug) return `<a href="${h}">${text}</a>`;
		const id = slug[1];
		const title = titleOf?.(id) ?? null;
		const before = out.slice(Math.max(0, offset - 200), offset);
		// named = the item was already spoken just before the link — by exact words OR by a shortened
		// form (the conductor trims long titles in rows; a 24-char prefix catches the trim), or the
		// link's own text repeating the bold title: "**Title** ([Title](/work/<id>))" — the row form
		const named =
			title !== null &&
			(namedJustBefore.test(before) || before.includes(esc(title).slice(0, 24)) || before.includes(text));
		return named
			? `<a href="${esc(withBase(`/work/${id}`, base))}" title="Open the item">${esc(id.slice(0, 8))}</a>`
			: `<a href="${h}">${title ? esc(title) : text}</a>`;
	});
	// Bare item references the conductor is told to emit: /work/<publicId> — "item 200c3633", never a bare slug.
	// The "**Title** (/work/<id>)" row form already names the item — there the id stays a quiet
	// short id instead of repeating the title (the same named-just-before rule the link pass uses).
	out = out.replace(/(^|[\s(])\/work\/([A-Za-z0-9-]{8,})/g, (_m, pre: string, id: string, offset: number) => {
		const title = titleOf?.(id);
		const before = out.slice(Math.max(0, offset - 200), offset);
		const named = title != null && (before.includes(esc(title)) || before.includes(esc(title).slice(0, 24)));
		const anchor = (text: string) =>
			`<a href="${esc(withBase(`/work/${id}`, base))}" title="Open the item">${text}</a>`;
		return named
			? `${pre}${anchor(esc(id.slice(0, 8)))}`
			: `${pre}${anchor(title ? esc(title) : `${esc(label)} ${esc(id.slice(0, 8))}`)}`;
	});
	return out.replace(/\u0000(\d+)\u0000/g, (_m, i: string) => stashes[Number(i)] ?? '');
}

// ——— Headings (gauntlet r3, R1) ———
// A section heading in the conductor's hand is either a markdown ##/### line or a paragraph that is
// nothing but one bold phrase — with an optional "(N)" count and a trailing colon. It renders as ONE
// heading block: 13px/600 in the foreground colour, a muted mono count, and the rhythm's margins
// (20 above, 6 below) — never the inline-strong recipe, which is body-size.

/** A section heading that says nothing in it needs the person — its block folds to one quiet line. */
const QUIET_SECTION = /need nothing|nothing (?:for|from) you|no action|closed/i;
/** A paragraph that is one bold phrase, with or without a trailing colon — a section heading in the conductor's hand. */
const BOLD_HEADING = /^\s*\*\*([^*\n]+)\*\*:?\s*$/;

export interface Heading {
	html: string;
	/** The heading says nothing here needs the person. */
	quiet: boolean;
	/** The "(N)" the heading carries, when it carries one. */
	count: number | null;
}

/** The one heading recipe, from the raw (escaped) title text. */
export function headingBlock(rawTitle: string, base: PathBase, titleOf?: (id: string) => string | null): Heading {
	const title = rawTitle.trim().replace(/:\s*$/, '');
	const count = /\((\d+)\)/.exec(title);
	const quiet = QUIET_SECTION.test(title);
	const html = `<h5 class="lite-h"><span class="lite-h-title">${renderInline(title, base, 'item', titleOf).replace(
		/\((\d+)\)/g,
		'<span class="lite-h-count">($1)</span>'
	)}</span></h5>`;
	return { html, quiet, count: count ? Number(count[1]) : null };
}

// ——— Rows (gauntlet r3, R3) ———
// A list row is a grid the eye scans down a column: [mono index][title][status]. The conductor writes
// "**Title** — status clause"; everything after the first " — " is the status column. A clause that
// starts with a known status word wears the SAME chip as the inbox (tones.ts decides the recipe, so
// one fact wears one chip everywhere); any other clause is muted text, one line, the full words in
// its title. A done or dropped row's title steps back to the muted colour; a failed one stays ink.

/** The conductor's status words → the app's own status (or feed kind), and whether the row's title recedes. */
const STATUS_WORDS: Record<string, { as: string; recede: boolean }> = {
	failed: { as: 'failed', recede: false },
	'run-failed': { as: 'failed', recede: false },
	refused: { as: 'failed', recede: false },
	classifying: { as: 'classifying', recede: false },
	'classifying-stalled': { as: 'classifying', recede: false },
	captured: { as: 'captured', recede: false },
	queued: { as: 'queued', recede: false },
	'needs-pick': { as: 'classifying', recede: false },
	blocked: { as: 'captured', recede: false },
	stalled: { as: 'classifying', recede: false },
	awaiting: { as: 'review', recede: false },
	'awaiting-approval': { as: 'review', recede: false },
	review: { as: 'review', recede: false },
	running: { as: 'running', recede: false },
	live: { as: 'running', recede: false },
	done: { as: 'done', recede: true },
	passed: { as: 'done', recede: true },
	delivered: { as: 'done', recede: true },
	dropped: { as: 'dropped', recede: true },
	closed: { as: 'dropped', recede: true },
	unread: { as: 'captured', recede: false }
};

/** The Mark recipe as HTML — the same glyph Badge.svelte + Mark.svelte draw for a tone. */
function markHtml(tone: Tone | null): string {
	if (tone === 'ok')
		return '<svg class="ui-mark" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
	if (tone === 'attention') return '<span class="ui-attn" aria-hidden="true">!</span>';
	if (tone === 'warn' || tone === 'danger' || tone === 'active')
		return `<span class="ui-dot ui-dot-${tone}" aria-hidden="true"></span>`;
	return '';
}

/** The Badge recipe as HTML — `tag` is the square bordered chip the inbox wears for the same status. */
export function chipHtml(word: string): string | null {
	const known = STATUS_WORDS[word.toLowerCase()];
	if (!known) return null;
	const { variant, tone } = statusBadge(known.as);
	return `<span class="ui-badge ui-badge-${variant}">${markHtml(tone)}${esc(word.toLowerCase())}</span>`;
}

/* an italic clause leaves its closing marker unpaired once its opening word became the chip:
   "*failed, unread*." → "unread." — the opener sat before the word, so the first lone marker
   (never a ** pair) is the dangling one */
function dangling(segment: string): string {
	const lone = [...segment.matchAll(/(?<!\*)\*(?!\*)/g)];
	if (lone.length % 2 === 0) return segment;
	const at = lone[0].index;
	return segment.slice(0, at) + segment.slice(at + 1);
}

/** The status column of a row: the clause after the title's dash, split into its chip (when a segment opens with a status word) and the rest as a muted note. */
export function splitStatus(clause: string): { word: string | null; note: string } {
	const segments = clause.split(' — ');
	for (let i = 0; i < segments.length; i++) {
		const m = /^\s*\*{0,2}\s*([A-Za-z][A-Za-z-]*)/.exec(segments[i]);
		const word = m?.[1] ?? '';
		if (STATUS_WORDS[word.toLowerCase()]) {
			const rest = segments[i].slice(m!.index + m![0].length).replace(/^[\*,\s]+/, '');
			return {
				word,
				note: [...segments.slice(0, i), rest, ...segments.slice(i + 1)].map(dangling).filter(Boolean).join(' — ')
			};
		}
	}
	return { word: null, note: clause };
}

/** Where a row's title ends and its status clause begins: the first " — " outside the title's own bold span — the conductor writes "**Title — with a dash of its own** — status". Null when there is no such dash. */
export function splitTitle(l: string): { title: string; clause: string } | null {
	const open = /^\s*\*\*/.test(l);
	let from = 0;
	if (open) {
		const close = l.indexOf('**', /^\s*\*\*/.exec(l)![0].length);
		if (close < 0) return null; // an unclosed bold is the model's own malformed line: rendered as it is
		from = close + 2;
	}
	const idx = l.indexOf(' — ', from);
	if (idx < 0) return null;
	return { title: l.slice(0, idx), clause: l.slice(idx + 3) };
}

// ——— Sections (gauntlet r4, C1) ———

/** A line that opens a section: a markdown heading, or a paragraph that is one bold phrase. */
const isHeadingLine = (l: string) => /^\s{0,3}#{1,6}\s+\S/.test(l) || BOLD_HEADING.test(l);

/**
 * A recap (or any headed text) without one of its sections: from the heading that names it —
 * `## Name`, `### Name:` or `**Name:**` — up to the next heading. The stored text stays whole
 * (ADR-0014's template); the card shows the rest.
 */
export function withoutSection(raw: string, name: string): string {
	const lines = raw.replace(/\r\n/g, '\n').split('\n');
	const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
	const heading = new RegExp(`^\\s*(?:#{1,6}\\s+${escaped}:?\\s*$|\\*\\*${escaped}:?\\*\\*\\s*$)`, 'i');
	const at = lines.findIndex((l) => heading.test(l));
	if (at < 0) return raw;
	let end = at + 1;
	while (end < lines.length && !isHeadingLine(lines[end])) end++;
	const rest = [...lines.slice(0, at), ...lines.slice(end)];
	// the blank line that closed the removed section is not a leading gap
	while (rest.length > 0 && rest[0].trim() === '') rest.shift();
	return rest.join('\n');
}

function plain(escaped: string): string {
	return escaped.replace(/\*\*|\*|`/g, '').trim();
}

/**
 * Block-level: headings, unordered lists, fenced code, blank-line paragraphs. Input is raw model
 * text; output is HTML safe to inject. `base` is SvelteKit's base path so links work under the
 * hosted SPA too. A heading that says "nothing here needs you" folds EVERYTHING up to the next
 * heading — its list, a run-on paragraph, whatever the model wrote — into a collapsed <details>,
 * one quiet line that opens on demand, so the work outshouts the ignore-list.
 */
export function renderLite(raw: string, base: PathBase = '', titleOf?: (id: string) => string | null): string {
	const lines = esc(raw).replace(/\r\n/g, '\n').split('\n');
	const out: string[] = [];
	let list: string[] = [];
	let ordered = false;
	let para: string[] = [];
	let code: string[] | null = null;
	/** Set while a quiet heading is open: every block until the next heading lands inside the fold. */
	let fold: { heading: string; count: number | null; items: number; blocks: string[] } | null = null;

	const push = (html: string) => (fold ? fold.blocks.push(html) : out.push(html));
	const closeFold = () => {
		if (!fold) return;
		// the list's own count is the truth when there is a list; a run-on paragraph trusts the heading's "(N)"
		const n = Math.max(1, fold.items > 0 ? fold.items : (fold.count ?? fold.blocks.length));
		out.push(
			`<details class="lite-fold"><summary>${n} item${n === 1 ? '' : 's'} need${n === 1 ? 's' : ''} nothing — <span class="fold-show">show</span><span class="fold-hide">hide</span></summary>${fold.heading}${fold.blocks.join('')}</details>`
		);
		fold = null;
	};
	const openHeading = (h: Heading) => {
		closeFold();
		if (h.quiet) fold = { heading: h.html, count: h.count, items: 0, blocks: [] };
		else push(h.html);
	};

	const flushPara = () => {
		if (para.length === 0) return;
		const boldOnly = para.length === 1 && BOLD_HEADING.test(para[0]);
		if (boldOnly) openHeading(headingBlock(BOLD_HEADING.exec(para[0])![1], base, titleOf));
		else push(`<p>${para.map((l) => renderInline(l, base, 'item', titleOf)).join('<br>')}</p>`);
		para = [];
	};
	const flushList = () => {
		if (list.length === 0) return;
		const tag = ordered ? 'ol' : 'ul';
		const items = list.map(rowItem).join('');
		push(`<${tag}>${items}</${tag}>`);
		if (fold) fold.items += list.length;
		list = [];
	};

	/** One list row: the grid [index][title][status], the status split out of "Title — clause". */
	function rowItem(l: string): string {
		const full = plain(l);
		const split = splitTitle(l);
		if (!split)
			return `<li class="lite-row" title="${full}"><span class="lite-row-title">${renderInline(l, base, 'item', titleOf)}</span><span class="lite-row-status"></span></li>`;
		const title = split.title;
		const { word, note } = splitStatus(split.clause);
		const chip = word ? chipHtml(word) : '';
		const recede = word ? STATUS_WORDS[word.toLowerCase()].recede : false;
		const noteHtml = note
			? `<span class="lite-row-note" title="${plain(note)}">${renderInline(note, base, 'item', titleOf)}</span>`
			: '';
		return `<li class="lite-row${recede ? ' is-done' : ''}" title="${full}"><span class="lite-row-title">${renderInline(title, base, 'item', titleOf)}</span><span class="lite-row-status">${chip}${noteHtml}</span></li>`;
	}

	for (const line of lines) {
		if (code) {
			if (/^\s*```\s*$/.test(line)) {
				push(`<pre><code>${code.join('\n')}</code></pre>`);
				code = null;
			} else code.push(line);
			continue;
		}
		if (/^\s*```\s*$/.test(line)) {
			flushPara();
			flushList();
			code = [];
			continue;
		}
		const h = /^(#{1,4})\s+(.*)$/.exec(line);
		if (h) {
			flushPara();
			flushList();
			openHeading(headingBlock(h[2], base, titleOf));
			continue;
		}
		const li = /^\s*[-*•]\s+(.*)$/.exec(line);
		const oli = /^\s*(\d+)[.)]\s+(.*)$/.exec(line);
		if (li || oli) {
			flushPara();
			const isOrdered = !!oli;
			if (list.length > 0 && isOrdered !== ordered) flushList();
			ordered = isOrdered;
			list.push((li ?? oli)![isOrdered ? 2 : 1]);
			continue;
		}
		if (line.trim() === '') {
			flushPara();
			// a blank line between two items of one list CONTINUES the list (markdown behavior) —
			// "1. a\n\n1. b" is one ol with counters running 01, 02 …, not two lists that both say 01.
			// The list closes when a non-item line arrives (heading, code, paragraph, list-type switch).
			continue;
		}
		flushPara();
		flushList();
		para.push(line);
	}
	if (code) push(`<pre><code>${code.join('\n')}</code></pre>`);
	flushPara();
	flushList();
	closeFold();
	return out.join('');
}
