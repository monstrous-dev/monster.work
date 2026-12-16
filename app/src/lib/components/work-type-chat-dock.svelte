<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import Icon from '$lib/components/ui/Icon.svelte';
	import { ApiError, api } from '$lib/client/api';
	import { timeAgo } from '$lib/client/format';
	import type { GraphChatMessage } from '$lib/types';
	import AttachmentChips from '$lib/components/AttachmentChips.svelte';
	import { ComposerAttachments } from '$lib/client/composer-attachments.svelte';

	// The docked process-editing chat (chief's ADR-0006 pattern, ported). One resumable pi
	// session per work type answers; this component is the display list, the input, and the
	// pending-draft state. The server's work_type_chat rows are the truth: every turn ends in
	// invalidateAll(), and `messages` replaces the local list — so the reply, the validation
	// notes and the draft banner all come from the ledger rather than from client guesswork.
	let {
		slug,
		messages: initial,
		pending,
		nextVersion
	}: {
		slug: string;
		messages: GraphChatMessage[];
		/** The work type's pending draft, if any. */
		pending: { id: number; baseVersion: number } | null;
		/** What approving the pending draft would create: baseVersion + 1. */
		nextVersion: number;
	} = $props();

	// svelte-ignore state_referenced_locally
	let list = $state<GraphChatMessage[]>(initial);
	let input = $state('');
	let busy = $state(false);
	let error = $state<string | null>(null);
	let scroller = $state<HTMLDivElement | null>(null);
	let inputEl = $state<HTMLTextAreaElement | null>(null);
	// the dock takes pasted screenshots only — it has no project workspace for the @ panel
	const attachments = new ComposerAttachments();

	$effect(() => {
		list = initial; // after an invalidation the server's rows win
	});
	$effect(() => {
		void list.length;
		scroller?.scrollTo({ top: scroller.scrollHeight });
	});

	const locked = $derived(busy || pending !== null);

	async function send(): Promise<void> {
		const text = input.trim();
		if (!text || locked) return;
		busy = true;
		error = null;
		input = '';
		const images = attachments.images.map(({ data, mimeType }) => ({ data, mimeType }));
		const describe = attachments.describe();
		attachments.clear();
		list = [
			...list,
			{ id: -1, typeKey: slug, role: 'user', text: text + (describe ?? ''), draftId: null, createdAt: new Date().toISOString() }
		];
		try {
			await api.workTypeChat(slug, text, images);
		} catch (e) {
			if (e instanceof ApiError && e.status < 500) {
				// refused before anything was stored (a pending draft, a busy session) — drop the optimistic row
				list = list.filter((m) => m.id !== -1);
			}
			error = e instanceof Error ? e.message : String(e);
		} finally {
			busy = false;
			await invalidateAll();
			inputEl?.focus();
		}
	}

	/** Enter sends; Shift+Enter is a newline. */
	function onKey(e: KeyboardEvent): void {
		if (e.key === 'Enter' && !e.shiftKey) {
			e.preventDefault();
			void send();
		}
	}
</script>

<aside class="card dock" aria-label="Process chat">
	<header class="dock-head">
		<span class="kicker dock-kicker"><Icon name="message-square" size={12} /> Process chat</span>
		<span class="muted dock-hint" title="Every change lands as a draft you approve; nothing is applied by the chat itself.">
			draft → approve → new version
		</span>
	</header>

	{#if pending}
		<div class="banner" role="status">
			<span class="kicker">Draft v{nextVersion} ready</span>
			<span>review above — approve or discard the pending draft first</span>
		</div>
	{/if}

	<div class="messages" bind:this={scroller} aria-live="polite">
		{#if list.length === 0}
			<div class="empty-dock">
				<div class="empty-title">No conversation yet</div>
				<div class="empty-sub">
					Ask for a change in plain words — e.g. “add a security review after the build step” or
					“why is the approval gate here?”. A change comes back as a draft.
				</div>
			</div>
		{/if}
		{#each list as m (m.id)}
			<div class="msg {m.role}">
				<div class="bubble">{m.text}</div>
				{#if m.role !== 'system'}
					<div class="meta kicker">
						{m.role}{#if m.draftId !== null} · <a class="link" href="#draft">draft #{m.draftId}</a>{/if} · {timeAgo(m.createdAt)}
					</div>
				{/if}
			</div>
		{/each}
		{#if busy}
			<div class="msg assistant">
				<div class="bubble thinking"><Icon name="loader-circle" size={12} strokeWidth={2} class="spin" /> thinking…</div>
			</div>
		{/if}
	</div>

	{#if error}
		<p class="notice error dock-error" role="alert"><Icon name="triangle-alert" size={14} /> {error}</p>
	{/if}

	<div class="composer">
		<AttachmentChips {attachments} onremove={() => inputEl?.focus()} />
		<textarea
			class="ui-textarea composer-textarea"
			rows="3"
			placeholder={pending ? 'Approve or discard the pending draft first…' : 'Ask for a change, or ask why the graph is the way it is — paste screenshots'}
			bind:value={input}
			bind:this={inputEl}
			onkeydown={onKey}
			onpaste={(e) => {
				if (!attachments.pasteHasFiles(e)) return;
				e.preventDefault();
				void attachments.absorbPaste(e).then((r) => {
					if (r.notice) error = r.notice;
				});
			}}
			disabled={locked}
			aria-label="Message to the process chat"
		></textarea>
		<div class="composer-row">
			<span class="kicker">
				{#if busy}the session is answering…{:else if pending}chat locked while a draft is pending{:else if input.length}{input.length.toLocaleString()} chars{:else}enter to send · shift+enter for a newline{/if}
			</span>
			<button class="ui-button composer-send" type="button" onclick={send} disabled={locked || !input.trim()}>
				{#if busy}<Icon name="loader-circle" size={13} strokeWidth={2} class="spin" />{:else}<Icon name="send" size={13} strokeWidth={2} />{/if}
				Send
			</button>
		</div>
	</div>
</aside>

<style>
	/* Sticky for the page's full height: the page's own top padding is 20px, so this fits the
	   viewport exactly and the composer never starts below the fold. */
	.dock {
		position: sticky;
		top: 20px;
		display: flex;
		flex-direction: column;
		height: calc(100vh - 40px);
		min-height: 440px;
		overflow: hidden;
	}
	.dock-head {
		display: flex;
		flex-direction: column;
		gap: 2px;
		padding: 12px 16px;
		border-bottom: 1px solid hsl(var(--border));
	}
	.dock-kicker {
		display: inline-flex;
		align-items: center;
		gap: 6px;
	}
	.dock-hint {
		font-size: 11px;
	}
	.banner {
		display: flex;
		flex-direction: column;
		gap: 2px;
		padding: 10px 16px;
		background: hsl(var(--accent));
		border-bottom: 1px solid hsl(var(--border));
		border-left: 3px solid hsl(var(--warn-dot));
		font-size: 12px;
		color: hsl(var(--muted-foreground));
	}
	.messages {
		flex: 1;
		min-height: 0;
		overflow-y: auto;
		display: flex;
		flex-direction: column;
		gap: 12px;
		padding: 14px 16px;
	}
	.empty-dock {
		padding: 24px 8px;
		text-align: center;
	}
	.empty-title {
		font-size: 14px;
		font-weight: 600;
		color: hsl(var(--foreground));
	}
	.empty-sub {
		margin-top: 6px;
		font-size: 12px;
		color: hsl(var(--muted-foreground));
	}
	.msg {
		display: flex;
		flex-direction: column;
		gap: 4px;
		max-width: 92%;
	}
	.msg.user {
		align-self: flex-end;
		align-items: flex-end;
	}
	.msg.assistant,
	.msg.system {
		align-self: flex-start;
	}
	.bubble {
		padding: 8px 11px;
		border: 1px solid hsl(var(--border));
		border-radius: var(--radius);
		background: hsl(var(--card, var(--background)));
		font-size: 12px;
		line-height: 1.5;
		white-space: pre-wrap;
		word-break: break-word;
		color: hsl(var(--foreground));
	}
	.msg.user .bubble {
		background: hsl(var(--primary));
		border-color: hsl(var(--primary));
		color: hsl(var(--primary-foreground, var(--background)));
	}
	.msg.system .bubble {
		background: hsl(var(--accent));
		border-radius: var(--radius-sm);
		color: hsl(var(--muted-foreground));
	}
	.thinking {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		color: hsl(var(--muted-foreground));
	}
	.spin {
		animation: dock-spin 900ms linear infinite;
	}
	@keyframes dock-spin {
		to {
			transform: rotate(360deg);
		}
	}
	.meta {
		font-size: 9px;
	}
	.dock-error {
		margin: 0 16px 10px;
	}
	.composer {
		display: flex;
		flex-direction: column;
		gap: 8px;
		padding: 12px 16px 14px;
		border-top: 1px solid hsl(var(--border));
	}
	.composer-textarea {
		min-height: 64px;
		max-height: 160px;
		font-size: 12px;
		resize: none;
	}
	.composer-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 10px;
	}
	.composer-send {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		min-height: 24px; /* WCAG 2.5.8 minimum target */
	}
</style>
