// ——— shared composer attachments: what paste and the @ panel put into one chat message ———
// One small store class per composer. Images go to the server as base64 (pi's prompt() takes
// them as ImageContent); @-picked files go as server paths (the server reads + inlines them
// with its own <file> convention); text files pasted from the clipboard go as content, because
// the browser never hands out the original path.

import type { ChatSendBody, ImageAttachmentPayload, PastedFilePayload } from '$lib/client/api';

export interface AttachedImage extends ImageAttachmentPayload {
	name: string;
}

export interface AttachedFile {
	/** Workspace-relative path when inside the workspace, absolute otherwise — display only. */
	path: string;
	abs: string;
	name: string;
}

const IMAGE_TYPES = new Set(['image/png', 'image/jpeg', 'image/gif', 'image/webp']);
const IMAGE_MAX_BYTES = 10_000_000;
const PASTE_TEXT_MAX_BYTES = 512_000;

export interface PasteOutcome {
	/** True when the paste carried files and they were taken — caller skips the default insert. */
	took: boolean;
	/** One-line refusal notes for the composer's error line. */
	notice: string | null;
}

export class ComposerAttachments {
	images = $state<AttachedImage[]>([]);
	files = $state<AttachedFile[]>([]);
	pasted = $state<PastedFilePayload[]>([]);

	get isEmpty(): boolean {
		return this.images.length === 0 && this.files.length === 0 && this.pasted.length === 0;
	}

	/** The display names, for the `[attached: …]` suffix on an optimistic line. */
	describe(): string | null {
		const names = [...this.images, ...this.files, ...this.pasted].map((a) => a.name);
		return names.length > 0 ? ` [attached: ${names.join(', ')}]` : null;
	}

	/** The payload extras for a chat send — omitted keys stay out of the JSON entirely. */
	payload(): Pick<ChatSendBody, 'images' | 'files' | 'pasted'> | {} {
		const out: Pick<ChatSendBody, 'images' | 'files' | 'pasted'> = {};
		if (this.images.length > 0) out.images = this.images.map(({ data, mimeType }) => ({ data, mimeType }));
		if (this.files.length > 0) out.files = this.files.map((f) => f.abs);
		if (this.pasted.length > 0) out.pasted = [...this.pasted];
		return out;
	}

	clear(): void {
		this.images = [];
		this.files = [];
		this.pasted = [];
	}

	addFile(file: AttachedFile): void {
		if (this.files.some((f) => f.abs === file.abs)) return;
		this.files = [...this.files, file];
	}

	removeImage(i: number): void {
		this.images = this.images.filter((_, idx) => idx !== i);
	}

	removeFile(i: number): void {
		this.files = this.files.filter((_, idx) => idx !== i);
	}

	removePasted(i: number): void {
		this.pasted = this.pasted.filter((_, idx) => idx !== i);
	}

	/** A data URL is what <img> thumbnails want; the payload wants bare base64. */
	imageUrl(img: AttachedImage): string {
		return `data:${img.mimeType};base64,${img.data}`;
	}

	/**
	 * Synchronous probe: does this clipboard event carry files? The caller calls it first so it
	 * can preventDefault during dispatch — reading file contents is async, too late to cancel.
	 */
	pasteHasFiles(e: ClipboardEvent): boolean {
		const items = e.clipboardData?.items;
		if (!items) return false;
		for (const item of Array.from(items)) {
			if (item.kind === 'file') return true;
		}
		return false;
	}

	/**
	 * Take everything pastable from one clipboard event. Images become base64 attachments;
	 * text files become pasted content; anything else is refused with a note. Returns `took`
	 * so the caller only suppresses the default insert when the clipboard was actually handled.
	 */
	async absorbPaste(e: ClipboardEvent): Promise<PasteOutcome> {
		const items = e.clipboardData?.items;
		if (!items) return { took: false, notice: null };
		const files: File[] = [];
		for (const item of Array.from(items)) {
			if (item.kind === 'file') {
				const f = item.getAsFile();
				if (f) files.push(f);
			}
		}
		if (files.length === 0) return { took: false, notice: null };

		const notices: string[] = [];
		const images: AttachedImage[] = [];
		const pasted: PastedFilePayload[] = [];
		for (const f of files) {
			if (IMAGE_TYPES.has(f.type)) {
				if (f.size > IMAGE_MAX_BYTES) {
					notices.push(`"${f.name}" is over 10 MB`);
					continue;
				}
				const buf = new Uint8Array(await f.arrayBuffer());
				let binary = '';
				for (let i = 0; i < buf.length; i += 0x8000) {
					binary += String.fromCharCode(...buf.subarray(i, i + 0x8000));
				}
				images.push({
					data: btoa(binary),
					mimeType: f.type as ImageAttachmentPayload['mimeType'],
					name: f.name || 'pasted image'
				});
				continue;
			}
			if (f.size > PASTE_TEXT_MAX_BYTES) {
				notices.push(`"${f.name}" is too big to paste as text`);
				continue;
			}
			const content = await f.text();
			// a binary masquerading as text: refuse on NUL, keep everything else
			if (content.includes('\u0000')) {
				notices.push(`"${f.name}" is not text`);
				continue;
			}
			pasted.push({ name: f.name || 'pasted.txt', content });
		}
		if (images.length === 0 && pasted.length === 0) {
			return { took: true, notice: notices.join(' · ') || 'nothing attachable in the clipboard' };
		}
		this.images = [...this.images, ...images];
		this.pasted = [...this.pasted, ...pasted];
		return { took: true, notice: notices.length > 0 ? notices.join(' · ') : null };
	}
}
