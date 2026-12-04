// Markdown-lite for assistant replies: everything is HTML-escaped FIRST, then a small inline and
// block grammar is applied to the escaped text — so the markup this returns can only ever be built
// from text that was already neutralised. Never pass untrusted raw HTML through here and never
// render model output any other way.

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
export function renderInline(escaped: string, base: PathBase, label = 'item', titleOf?: (id: string) => string | null): string {
	let out = escaped;
	// Inline code first, stashed behind placeholders no later pass can touch, restored at the end.
	const stashes: string[] = [];
	out = out.replace(/`([^`\n]+)`/g, (_m, c: string) => {
		// a bare filesystem path is a place, not code — say it in prose (the folder's name)
		const isPath = /^([A-Za-z]:[\\/]|~\/|\.\.?\/|\/)[^\s]*$/.test(c);
		const shown = isPath ? `<span class="lite-path">${esc(c.split(/[\\/]/).filter(Boolean).pop() ?? c)}</span>` : `<code>${c}</code>`;
		stashes.push(shown);
		return `\u0000${stashes.length - 1}\u0000`;
	});
	out = out.replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>');
	out = out.replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,!?:;]|$)/g, '$1<em>$2</em>');
	// The conductor writes "**Title** — [/work/<id>](/work/<id>)". Resolving the slug to the title
	// would repeat the bold title right before it, so the link resolves to a quiet short id instead;
	// when nothing names the item nearby, the slug resolves to the title.
	const namedJustBefore = new RegExp(
		`<strong>([^<]+)</strong>[^<]{0,8}$`
	);
	out = out.replace(/\[([^\]\n]+)\]\(([^)\s]+)\)/g, (m, text: string, href: string, offset: number) => {
		const h = safeHref(href);
		if (h === null) return m;
		const slug = /^\/?work\/([A-Za-z0-9-]+)/.exec(href);
		const textIsSlug = /^\/?work\/[A-Za-z0-9-]+/.test(text.trim());
		if (!(slug && textIsSlug)) return `<a href="${h}">${text}</a>`;
		const title = titleOf?.(slug[1]) ?? null;
		const before = out.slice(Math.max(0, offset - 200), offset);
		const named = namedJustBefore.test(before) && title && before.includes(esc(title));
		return named
			? `<a href="${h}" title="Open the item">${esc(slug[1].slice(0, 8))}</a>`
			: `<a href="${h}">${title ? esc(title) : text}</a>`;
	});
	// Bare item references the conductor is told to emit: /work/<publicId> — "item 200c3633", never a bare slug.
	out = out.replace(/(^|[\s(])\/work\/([A-Za-z0-9-]{8,})/g, (_m, pre: string, id: string) => {
		const title = titleOf?.(id);
		return `${pre}<a href="${esc(withBase(`/work/${id}`, base))}" title="Open the item">${title ? esc(title) : `${esc(label)} ${esc(id.slice(0, 8))}`}</a>`;
	});
	return out.replace(/\u0000(\d+)\u0000/g, (_m, i: string) => stashes[Number(i)] ?? '');
}

/**
 * Block-level: headings, unordered lists, fenced code, blank-line paragraphs. Input is raw model
 * text; output is HTML safe to inject. `base` is SvelteKit's base path so links work under the
 * hosted SPA too.
 */
export function renderLite(raw: string, base: PathBase = '', titleOf?: (id: string) => string | null): string {
	const lines = esc(raw).replace(/\r\n/g, '\n').split('\n');
	const out: string[] = [];
	let list: string[] = [];
	let ordered = false;
	let para: string[] = [];
	let code: string[] | null = null;

	const flushPara = () => {
		if (para.length === 0) return;
		out.push(`<p>${para.map((l) => renderInline(l, base, 'item', titleOf)).join('<br>')}</p>`);
		para = [];
	};
	const flushList = () => {
		if (list.length === 0) return;
		const tag = ordered ? 'ol' : 'ul';
		out.push(`<${tag}>${list.map((l) => `<li>${renderInline(l, base, 'item', titleOf)}</li>`).join('')}</${tag}>`);
		list = [];
	};

	for (const line of lines) {
		if (code) {
			if (/^\s*```\s*$/.test(line)) {
				out.push(`<pre><code>${code.join('\n')}</code></pre>`);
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
			const level = Math.min(h[1].length + 2, 6);
			out.push(`<h${level}>${renderInline(h[2], base, 'item', titleOf)}</h${level}>`);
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
			flushList();
			continue;
		}
		para.push(line);
	}
	if (code) out.push(`<pre><code>${code.join('\n')}</code></pre>`);
	flushPara();
	flushList();
	return out.join('');
}
