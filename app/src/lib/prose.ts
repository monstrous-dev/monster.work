import type { ItemEventKind, ZeroshotReceipt } from '$lib/types';

// ——— One human sentence from machine output ———
// A run's summary, error or receipt can carry anything: a real sentence, a worker's message
// envelope ({"content":[{"type":"text","text":"…"}]}), an HTML fragment, a <script> block, a stack
// trace. The work page shows a person ONE plain sentence and keeps the payload behind "Raw
// receipt" (gauntlet round 2: the ledger printed the envelope itself, twice). cleanProse is the
// cleaner: it pulls the human text out of an envelope, drops code and markup, collapses whitespace
// and caps the length — and answers null when nothing human is left, so the caller can say so in
// its own words.

/** A sentence is capped here; the ellipsis is part of the budget. */
export const SENTENCE_MAX = 200;

/** A <script> block — closed, or one that runs to the end of the string (a tail cut it off). */
const SCRIPT = /<script\b[^>]*>[\s\S]*?(?:<\/script\s*>|$)/gi;
/** Any other tag, opened or closed, even unfinished. */
const TAG = /<[a-z!/][^>]*>?/gi;
/** The string value of a human-text key inside an embedded message envelope, escapes still in it. */
const TEXT_KEY = /"(?:text|message|reason|detail|summary|result|error|description)"\s*:\s*"((?:[^"\\]|\\.)*)"/g;
/** JSON scaffolding: braces, brackets, keys, and the "worker |" joins of a cluster's output. */
const SCAFFOLD = /[{}[\]]|"[A-Za-z_][\w-]*"\s*:|\b(?:worker|verifier|conductor|validator)\s*\|/g;
/** A stack frame. */
const FRAME = /\n\s*at\s[^\n]*/g;
/** Keys that name a shape, not a message. */
const SHAPE_KEYS = new Set(['type', 'role', 'id', 'status', 'outcome', 'code', 'kind', 'schema']);

/** Undo JSON string escaping inside a matched value. */
function unescapeJson(s: string): string {
	try {
		return JSON.parse(`"${s}`) as string;
	} catch {
		return s.replace(/\\"/g, '"').replace(/\\[ntr]/g, ' ').replace(/\\\\/g, '\\');
	}
}

/** Every string leaf of a parsed JSON value, in document order, skipping the keys that name a shape. */
function stringsOf(v: unknown, out: string[] = []): string[] {
	if (typeof v === 'string') out.push(v);
	else if (Array.isArray(v)) for (const x of v) stringsOf(x, out);
	else if (v && typeof v === 'object')
		for (const [k, x] of Object.entries(v as Record<string, unknown>)) if (!SHAPE_KEYS.has(k)) stringsOf(x, out);
	return out;
}

/** Whether what is left reads as words a person wrote, not as output a machine printed: no markup or
 * scaffolding, at least two words, and one of them a real word — not a number, a path or a file. */
export function isProse(s: string): boolean {
	// not prose: markup, JSON scaffolding, a filesystem path, a shell prompt line, a string that is
	// mostly symbols — or an OS error that is nothing but a path and a code. A short human error
	// ("Error: no auth") is kept: it is the only thing the run had to say.
	if (s.length < 4 || /[<>{}|]|\\"/.test(s) || /"\w+"\s*:/.test(s)) return false;
	if (/[A-Za-z]:[\\/]|^\/?[\w.-]+\/[\w./-]+\b/.test(s) && !/[A-Za-z]:[\\/][^\s]*\s+[A-Za-z]{3,}\b/.test(s)) {
		// a path: allowed only when the sentence explains it ("the folder E:/x is missing") — never when
		// the message IS the path (an OS error), which is what "Error: ENOENT: … C:\…" is
		if (/\bENOENT\b|\bEADDRINUSE\b|\bECONNREFUSED\b|\bEACCES\b/.test(s)) return false;
		if (!/^\s*(the|a|an|in|at|could not|cannot|missing|not found|no )/i.test(s)) return false;
	}
	if (/^\s*\$\s|^\s*#\s|^\s*>\s/.test(s)) return false;
	const letters = (s.match(/[A-Za-z]/g) ?? []).length;
	if (letters / s.length < 0.55) return false;
	const words = s.split(/\s+/).filter(Boolean);
	if (words.length < 2) return false;
	return words.some((w) => /^[A-Za-z]{4,}[.!?,;:']*$/.test(w));
}

/** Cap a sentence; the ellipsis is part of the budget. */
export function capSentence(s: string, max = SENTENCE_MAX): string {
	return s.length > max ? `${s.slice(0, max - 1).trimEnd()}…` : s;
}

/**
 * The human sentence inside a run's summary or error, or null when there is none. Steps: pull the
 * text out of any embedded message envelope (a `"text":"…"` key anywhere, or any string in a value
 * that is whole-JSON); drop <script> blocks, tags, stack frames and JSON scaffolding; collapse
 * whitespace; cap.
 */
export function cleanProse(raw: string | null | undefined, max = SENTENCE_MAX): string | null {
	if (!raw) return null;
	let s = raw;
	const texts = [...s.matchAll(TEXT_KEY)].map((m) => unescapeJson(m[1]));
	if (texts.length > 0) s = texts.join(' ');
	else if (/^\s*[{\[]/.test(s)) {
		try {
			const all = stringsOf(JSON.parse(s.replace(/^\uFEFF/, '')) as unknown);
			if (all.length > 0) s = all.join(' ');
		} catch {
			/* not JSON — the stripping passes below have it */
		}
	}
	s = s
		.replace(SCRIPT, ' ')
		.replace(TAG, ' ')
		.replace(FRAME, ' ')
		.replace(SCAFFOLD, ' ')
		.replace(/\\[ntr]/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();
	if (!isProse(s)) return null;
	return capSentence(s, max);
}

/** The receipt as one human sentence: its summary, then its result, then its error — each cleaned. Null when nothing human is left. */
export function receiptSentence(r: ZeroshotReceipt | null): string | null {
	for (const field of [r?.summary, r?.result, r?.error]) {
		const s = cleanProse(field);
		if (s) return s;
	}
	return null;
}

/** What the ledger shows for a receipt: one sentence, never a payload. */
export function summarizeReceipt(r: ZeroshotReceipt | null): string {
	return receiptSentence(r) ?? 'Run finished with no summary.';
}

/**
 * One line from a run recap (the hamster-notes markdown, ADR-0014) — for rows where the whole
 * recap would be noise. The recap's "## Source prompt" section is the spec echoed back — never
 * news, and it crowds out the title on the board's done rows — so it is skipped first; the first
 * prose line of any other section ("Where we are", the Shorthand bullets, "Next step") is the
 * sentence. Null when the recap is headings only — the caller says so in its own words.
 */
export function recapSentence(raw: string | null | undefined, max = SENTENCE_MAX): string | null {
	if (!raw) return null;
	const chunks = raw.split(/^#{1,6}\s+/m); // before every "## Heading" — heading text stays as the chunk's first line
	for (const chunk of chunks) {
		const lines = chunk.split(/\r?\n/);
		const heading = (lines.shift() ?? '').trim(); // the chunk's first line IS the heading text
		if (!heading || /^Source prompt\b/i.test(heading)) continue; // the spec echo: never news
		for (const line of lines) {
			const s = cleanProse(line.replace(/^[-*]\s*/, '').replace(/\*\*|__/g, ''), max); // a bullet is a sentence too; emphasis stripped
			if (s) return s;
		}
	}
	return null;
}

/**
 * The first sentence of ONE named recap section — the outcome card's next-step line reads the
 * recap's "## Next step" this way. Same chunk rules as recapSentence; null when the section is
 * absent or says nothing prose-like.
 */
export function recapSectionSentence(
	raw: string | null | undefined,
	heading: RegExp,
	max = SENTENCE_MAX
): string | null {
	if (!raw) return null;
	for (const chunk of raw.split(/^#{1,6}\s+/m)) {
		const lines = chunk.split(/\r?\n/);
		const head = (lines.shift() ?? '').trim(); // the chunk's first line IS the heading text
		if (!head || !heading.test(head)) continue;
		for (const line of lines) {
			const s = cleanProse(line.replace(/^[-*]\s*/, '').replace(/\*\*|__/g, ''), max);
			if (s) return s;
		}
	}
	return null;
}

/** The approval-park wrapper around a worker report — the pause is the run's status, not its summary. */
const PARK_WRAPPER = /The process graph reached the approval gate \([^)]*\); the run is paused until you decide\. Worker's report:\s*/;

/** A park summary boiled down to the worker's report (the pause is the status, not the summary). */
export function workerReportFrom(text: string | null | undefined): string | null {
	if (!text) return null;
	const stripped = text
		.replace(PARK_WRAPPER, '')
		.replace(/^#+\s*/gm, '')
		.replace(/\*\*/g, '')
		.trim();
	return stripped || null;
}

/** The one sentence a run's row shows: its error if it failed, else its summary, else its receipt's — in plain words either way. */
/**
 * The validator's verdict inside a run's raw output: the cluster log carries lines like
 * `validator |   "approved": true,` or `Validation: approved`. Null when no verdict is in there.
 */
export function validatorVerdict(
	raw: string | null | undefined
): 'approved' | 'rejected' | null {
	if (!raw) return null;
	if (/validator[^\n]*"approved"\s*:\s*true|Validation:\s*approved\b/i.test(raw)) return 'approved';
	if (/validator[^\n]*"approved"\s*:\s*false|Validation:\s*rejected\b/i.test(raw)) return 'rejected';
	return null;
}

export function runSentence(run: {
	status?: string;
	summary: string | null;
	error: string | null;
	receipt: ZeroshotReceipt | null;
}): string {
	// The settlement mismatch, said out loud (2026-12-15): a run whose validator approved the work
	// can still settle as failed (the worker never emitted the closing JSON block, or the stall
	// rope fired) — and the ledger then reads "failed" next to an Updates feed that says "passed".
	// When the raw output carries the verdict, the row says so instead of a log crumb.
	const verdict = validatorVerdict([run.error, run.summary, run.receipt?.summary, run.receipt?.result].filter(Boolean).join('\n'));
	if (verdict === 'approved' && run.status === 'failed') {
		return 'Validator approved the work — the run settled as failed, so the delivery went out as a pass-with-warning.';
	}
	if (verdict === 'rejected' && run.status === 'failed') {
		return 'Validator rejected the work — the run failed and nothing was delivered.';
	}
	const own = run.error ? cleanProse(run.error) : cleanProse(run.summary);
	if (own) return own;
	const fromReceipt = receiptSentence(run.receipt);
	if (fromReceipt) return fromReceipt;
	return run.error || run.status === 'failed'
		? 'The run failed without a plain summary — the raw receipt has the output.'
		: 'Run finished with no summary.';
}

// ——— The feed's headline (gauntlet r4, C5) ———
// Older feed rows were written before the cleaner existed and still carry a worker's envelope
// ("run #8 failed: nt":{"type":"text"…") or a machine path ("… Starting eternal-falcon-60 Config:
// C:\Users\…"). At render time every milestone goes through the cleaner again: the trailing path
// is dropped, and whatever is left is shown only if it reads as prose — else the kind's own plain
// sentence. A safety net, so no surface can print a payload.

/** A trailing "Config: C:\…" (or any `word:` followed by a filesystem path) — a place, not prose. */
const TRAILING_PATH = /\s+[A-Za-z][\w-]*\s*:\s*(?:[A-Za-z]:[\\/]|~[\\/]|\/)\S*\s*$/;

/** What a row says when its milestone text is not prose — in the kind's own words, never a payload. */
export const FEED_FALLBACK: Record<ItemEventKind, string> = {
	passed: 'Run passed — open the item for the receipt',
	failed: 'Run failed — open the item for the receipt',
	'awaiting-approval': 'Run paused for your approval — open the item',
	'node-passed': 'Node passed — open the item for the receipt',
	'node-rejected': 'Node rejected the work — open the item for the receipt',
	repair: 'A repair was made — open the item for the receipt',
	note: 'A note — open the item to read it'
};

/** The one line a feed row shows: the milestone's text without its trailing machine path, only while it still reads as prose — else the kind's plain sentence. */
export function feedHeadline(kind: ItemEventKind, text: string | null | undefined, max = SENTENCE_MAX): string {
	const fallback = FEED_FALLBACK[kind] ?? 'A milestone — open the item';
	if (!text) return fallback;
	const stripped = workerReportFrom(text.replace(TRAILING_PATH, '').trim()) ?? undefined;
	return cleanProse(stripped ?? undefined, max) ?? fallback;
}
