import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';

// ——— chat attachments: pasted images/files and @-picked files become real prompt context ———
// Three sources feed one expansion:
//   · images    — pasted screenshots, sent as base64 ImageContent straight into pi's prompt()
//   · files     — @-panel picks, server paths read here and inlined as pi's own <file> blocks
//                 (the CLI convention from file-processor.js — the model already reads that shape)
//   · pasted    — text files pasted from the OS clipboard; the browser cannot give the server a
//                 path, so the client sends the content and the server wraps it the same way
// Everything is appended BEFORE the user's words in one text prompt, so neither the direct nor
// the managed session needs read-tool access to the attachment's location.

/** One pasted image: base64 (no data: URL prefix) + its mime type, as the client sends it. */
export const ImageAttachmentInput = z.object({
	data: z.string().min(16).max(10_000_000),
	mimeType: z.enum(['image/png', 'image/jpeg', 'image/gif', 'image/webp'])
});

/** The pi prompt shape — what session.prompt() takes in its images option. */
export type PromptImage = { type: 'image'; data: string; mimeType: string };

/** Tag client image payloads for pi — the wire never carries the redundant type field. */
export function toPromptImages(images?: ImageAttachment[] | null): PromptImage[] {
	return (images ?? []).map((i) => ({ type: 'image' as const, data: i.data, mimeType: i.mimeType }));
}

/** A text file pasted from the clipboard: name plus utf-8 content (path is unknowable client-side). */
export const PastedFileInput = z.object({
	name: z.string().trim().min(1).max(255),
	content: z.string().max(1_000_000)
});

export const AttachmentsInput = z.object({
	images: z.array(ImageAttachmentInput).max(6).optional(),
	/** Server-side paths from the @ panel (absolute, or workspace-relative resolved against `root`). */
	files: z.array(z.string().trim().min(1).max(1024)).max(12).optional(),
	/** Clipboard text files the client already read. */
	pasted: z.array(PastedFileInput).max(6).optional()
});

export type ImageAttachment = z.infer<typeof ImageAttachmentInput>;
export type PastedFile = z.infer<typeof PastedFileInput>;
export type Attachments = z.infer<typeof AttachmentsInput>;

/** Nothing: no images, no file picks, no pasted files. */
export function hasAttachments(a: Attachments | undefined | null): boolean {
	return !!a && ((a.images?.length ?? 0) > 0 || (a.files?.length ?? 0) > 0 || (a.pasted?.length ?? 0) > 0);
}

const TEXT_FILE_MAX = 200_000; // bytes of one text file inlined into the prompt
const TEXT_TOTAL_MAX = 512_000; // bytes of all <file> blocks together
const IMAGE_MIME_BY_EXT: Record<string, ImageAttachment['mimeType']> = {
	'.png': 'image/png',
	'.jpg': 'image/jpeg',
	'.jpeg': 'image/jpeg',
	'.gif': 'image/gif',
	'.webp': 'image/webp'
};
/** Extensions never inlined as text — the sniff below catches binaries, this catches known ones. */
const BINARY_EXT = new Set([
	'.exe', '.dll', '.so', '.dylib', '.zip', '.gz', '.tar', '.7z', '.rar', '.pdf', '.doc', '.docx',
	'.xls', '.xlsx', '.ppt', '.pptx', '.woff', '.woff2', '.ttf', '.otf', '.eot', '.mp3', '.mp4',
	'.mov', '.avi', '.mkv', '.wav', '.ogg', '.webm', '.jar', '.class', '.pyc', '.wasm', '.db',
	'.sqlite', '.sqlite3', '.node', '.bin', '.iso', '.img', '.psd', '.ai', '.sketch'
]);

export interface ExpandedAttachments {
	/** `<file>` blocks (pi's convention), to prepend to the user's words. */
	text: string;
	/** Images for pi's prompt() images option, plus anything the @ panel picked from disk. */
	images: PromptImage[];
	/** One short line for the ledger and the transcript: what was attached. */
	display: string | null;
}

function fileBlock(name: string, content: string): string {
	return `<file name="${name}">\n${content}\n</file>\n`;
}

/** Looks textual: no NUL in the sample and no run of control characters. */
function looksTextual(sample: Buffer): boolean {
	for (const b of sample) {
		if (b === 0) return false;
	}
	return true;
}

/**
 * Resolve one @-picked path. Relative paths resolve against the surface's workspace root and may
 * not escape it; absolute paths are taken as given (the panel only hands out paths it listed).
 * Returns null when the file does not exist or is a directory.
 */
function resolvePickedPath(picked: string, root: string | undefined): string | null {
	const abs = path.isAbsolute(picked)
		? path.normalize(picked)
		: root
			? path.resolve(root, picked)
			: null;
	if (!abs || !path.isAbsolute(abs)) return null;
	// A relative pick must stay inside its workspace root; absolute picks are taken as given —
	// the panel only hands out paths it listed itself, on a loopback server the person owns.
	if (!path.isAbsolute(picked) && root) {
		const rel = path.relative(root, abs);
		if (rel.startsWith('..') || path.isAbsolute(rel)) return null;
	}
	try {
		const st = fs.statSync(abs);
		if (!st.isFile()) return null;
	} catch {
		return null;
	}
	return abs;
}

const emptyExpansion = (): ExpandedAttachments => ({ text: '', images: [], display: null });

/**
 * Expand every attachment into prompt parts. Never throws: an unreadable pick is dropped and
 * named in `display` — the words already typed must go through regardless of one bad file.
 */
export function expandAttachments(attachments: Attachments | undefined, root: string | undefined): ExpandedAttachments {
	if (!hasAttachments(attachments)) return emptyExpansion();
	const a = attachments as Attachments;
	const images: PromptImage[] = toPromptImages(a.images);
	const blocks: string[] = [];
	const attached: string[] = [];
	const refused: string[] = [];
	let total = 0;

	const pushBlock = (label: string, content: string): void => {
		const size = Buffer.byteLength(content);
		if (total + size > TEXT_TOTAL_MAX) {
			refused.push(label);
			return;
		}
		total += size;
		blocks.push(fileBlock(label, content));
	};

	for (const pick of a.files ?? []) {
		const abs = resolvePickedPath(pick, root);
		if (!abs) {
			refused.push(pick);
			continue;
		}
		const ext = path.extname(abs).toLowerCase();
		const imageMime = IMAGE_MIME_BY_EXT[ext];
		try {
			if (imageMime) {
				const buf = fs.readFileSync(abs);
				if (buf.byteLength > 10_000_000) {
					refused.push(path.basename(abs));
					continue;
				}
				images.push({ type: 'image', data: buf.toString('base64'), mimeType: imageMime });
				attached.push(path.basename(abs));
			} else if (BINARY_EXT.has(ext)) {
				refused.push(path.basename(abs));
				continue;
			} else {
				const st = fs.statSync(abs);
				if (st.size > TEXT_FILE_MAX) {
					refused.push(path.basename(abs));
					continue;
				}
				const buf = fs.readFileSync(abs);
				if (!looksTextual(buf.subarray(0, 8000))) {
					refused.push(path.basename(abs));
					continue;
				}
				pushBlock(abs, buf.toString('utf-8'));
				attached.push(path.basename(abs));
			}
		} catch {
			refused.push(path.basename(abs));
		}
	}

	for (const pasted of a.pasted ?? []) {
		const ext = path.extname(pasted.name).toLowerCase();
		if (BINARY_EXT.has(ext) || !looksTextual(Buffer.from(pasted.content.slice(0, 8000), 'utf-8'))) {
			refused.push(pasted.name);
			continue;
		}
		pushBlock(pasted.name, pasted.content);
		attached.push(pasted.name);
	}

	const parts: string[] = [];
	if (blocks.length > 0) parts.push(blocks.join(''));
	if (refused.length > 0) {
		parts.push(
			`[not attached — unreadable or unsupported: ${refused.map((r) => `"${r}"`).join(', ')}]`
		);
	}
	const display =
		attached.length + refused.length > 0
			? ` [attached: ${[...attached, ...refused.map((r) => `${r} (refused)`)].join(', ')}]`
			: null;
	return { text: parts.join('\n'), images, display };
}

/** The prompt text: attachment blocks first, then the words the person typed. */
export function promptWithAttachments(text: string, expanded: ExpandedAttachments): string {
	return expanded.text ? `${expanded.text}\n${text}` : text;
}
