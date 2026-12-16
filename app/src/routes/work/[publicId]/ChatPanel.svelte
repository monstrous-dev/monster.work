<script lang="ts">
	import { onMount } from 'svelte';
	import { SvelteSet } from 'svelte/reactivity';
	import { ApiError, api, chatStreamUrl, pairingToken } from '$lib/client/api';
	import { PI_NOT_AUTHENTICATED, type ChatEvent, type ChatMessage, type ChatRole, type RunSummary } from '$lib/types';
	import Alert from '$lib/components/ui/Alert.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Card from '$lib/components/ui/Card.svelte';
	import Spinner from '$lib/components/ui/Spinner.svelte';
	import Textarea from '$lib/components/ui/Textarea.svelte';
	import RunOutcomeCard from '$lib/components/RunOutcomeCard.svelte';
	import AttachmentChips from '$lib/components/AttachmentChips.svelte';
	import FilePalette from '$lib/components/FilePalette.svelte';
	import { ComposerAttachments } from '$lib/client/composer-attachments.svelte';

	// The work-item conversation (ADR-0020). One EventSource per mount carries everything: the
	// stored history, live deltas, the final reply, errors. A send is optimistic — the line appears
	// at once and is replaced by the persisted message once the POST answers. The panel owns its
	// own card: a bordered Conversation card appears once there are messages; an empty conversation
	// is one muted line above the composer, never a reserved box (P2).

	let { publicId, workspaceRoot = null }: { publicId: string; workspaceRoot?: string | null } = $props();

	/** A conversation line: persisted (id) or optimistic (clientId) — never both. */
	interface Line {
		key: string;
		id: number | null;
		role: ChatRole;
		content: string;
	}

	const fromMessage = (m: ChatMessage): Line => ({ key: `m${m.id}`, id: m.id, role: m.role, content: m.content });

	let lines = $state<Line[]>([]);
	let text = $state('');
	let draft = $state('');
	let status = $state<string | null>(null);
	let busy = $state(false);
	let connected = $state(false);
	let error = $state<string | null>(null);
	/** Sticky: pi has no credentials — shown with a reconnect until they are added. */
	let blocked = $state<string | null>(null);
	let logEl = $state<HTMLElement | null>(null);

	// ——— attachments + the @ file panel: shared with every other composer ———
	const attachments = new ComposerAttachments();
	let paletteEl = $state<FilePalette | null>(null);
	let taEl = $state<HTMLTextAreaElement | null>(null);
	let source: EventSource | null = null;
	// The workbench's in-conversation run events (spec §9): settled cards + the live activity tail.
	let runCards = $state<RunSummary[]>([]);
	// Every run id a card was shown for, across reconnects: the stream replays the latest failed run
	// on every connect (the evidence survives a reload), and one card per run is the whole contract —
	// never a duplicate on reconnect, never a resurrected card the person already acted on.
	let seenRunIds = new SvelteSet<number>();
	let runLog = $state<string[]>([]);

	function upsert(message: ChatMessage) {
		if (lines.some((l) => l.id === message.id)) return;
		lines.push(fromMessage(message));
	}

	function handle(event: ChatEvent) {
		switch (event.type) {
			case 'history':
				// A reconnect resets the list, but an optimistic line still in flight stays.
				lines = [...event.messages.map(fromMessage), ...lines.filter((l) => l.id === null)];
				break;
			case 'user':
				upsert(event.message);
				break;
			case 'delta':
				draft += event.text;
				busy = true;
				break;
			case 'status':
				status = event.text;
				break;
			case 'assistant':
				upsert(event.message);
				draft = '';
				status = null;
				break;
			case 'error':
				if (event.code === PI_NOT_AUTHENTICATED) {
					// The server said so in one frame and closed: do not let EventSource retry forever.
					blocked = event.message;
					source?.close();
					connected = false;
				} else {
					error = event.message;
				}
				break;
			case 'done':
				busy = false;
				draft = '';
				status = null;
				break;
			case 'run':
				// The outcome moment (the workbench spec §11.5): the settled run lands IN the item's
				// conversation, with its affordances right there — once per run, however often the
				// stream replays it.
				if (!seenRunIds.has(event.run.id)) {
					seenRunIds.add(event.run.id);
					runCards = [...runCards, event.run];
				}
				break;
			case 'run-log':
				runLog = [...runLog.slice(-40), event.line];
				break;
			case 'ready':
				break;
		}
	}

	function connect() {
		source?.close();
		blocked = null;
		error = null;
		const es = new EventSource(chatStreamUrl(publicId, { token: pairingToken() }));
		source = es;
		es.onopen = () => (connected = true);
		// A dropped stream reconnects by itself; Send simply waits until it is back.
		es.onerror = () => (connected = false);
		es.onmessage = (e) => {
			try {
				handle(JSON.parse(e.data) as ChatEvent);
			} catch {
				/* a malformed frame is dropped; the next one carries on */
			}
		};
	}

	onMount(() => {
		connect();
		return () => source?.close();
	});

	async function send(e?: SubmitEvent) {
		e?.preventDefault();
		const value = text.trim();
		if (!value || busy) return;
		const key = `c${crypto.randomUUID()}`;
		lines.push({ key, id: null, role: 'user', content: value + (attachments.describe() ?? '') });
		text = '';
		const extras = attachments.payload();
		attachments.clear();
		error = null;
		busy = true;
		try {
			const { message } = await api.sendMessage(publicId, { text: value, ...extras });
			// The stream's `user` frame may already have landed: replace the optimistic line, never duplicate.
			lines = lines.filter((l) => l.key !== key && l.id !== message.id);
			lines.push(fromMessage(message));
		} catch (e) {
			lines = lines.filter((l) => l.key !== key);
			if (
				e instanceof ApiError &&
				e.body &&
				typeof e.body === 'object' &&
				'code' in e.body &&
				e.body.code === PI_NOT_AUTHENTICATED
			) {
				blocked = e.message;
			} else {
				error = e instanceof Error ? e.message : String(e);
			}
			// A 409 means another turn is still running — the panel stays busy.
			if (!(e instanceof ApiError && e.status === 409)) busy = false;
		}
	}

	async function stop() {
		try {
			await api.stopChat(publicId);
		} catch (e) {
			error = e instanceof Error ? e.message : String(e);
		}
	}

	function key(e: KeyboardEvent) {
		// the @ file panel claims arrows/enter/tab/esc while it is open — Enter must attach, not send
		if (paletteEl?.handleKey(e)) return;
		if (e.key === '@') {
			paletteEl?.openAt(taEl);
			return;
		}
		if (e.key === 'Enter' && !e.shiftKey) {
			e.preventDefault();
			void send();
		}
	}

	function pickAttachment(f: { abs: string; name: string; path: string }) {
		// the panel already stripped the @fragment — the chip carries the file, the words stay the words
		attachments.addFile(f);
		taEl?.focus();
	}

	function paste(e: ClipboardEvent) {
		if (!attachments.pasteHasFiles(e)) return;
		e.preventDefault();
		void attachments.absorbPaste(e).then((r) => {
			if (r.notice) error = r.notice;
		});
	}

	// Keep the newest line in view.
	$effect(() => {
		void lines.length;
		void draft;
		logEl?.scrollTo({ top: logEl.scrollHeight });
	});
</script>

<div class="chat">
	{#if lines.length === 0 && !busy}
		<!-- the empty state has no card of its own: the muted line rides inside the composer below,
		     so the conversation's first home is where the conversation will live (gauntlet r3) -->
	{:else}
		<Card kicker="Conversation" class="chat-card">
			<div class="chat-log" bind:this={logEl} aria-live="polite">
				{#each lines as line (line.key)}
					{#if line.role !== 'assistant' || line.content.trim().length > 0}
						<div class="msg m-{line.role}">
							<span class="msg-role">{line.role === 'user' ? 'you' : 'chief'}</span>
							<p class="msg-body">{line.content}</p>
						</div>
					{/if}
				{/each}
				{#if runLog.length}
					<pre class="chat-runlog">{runLog.join('\n')}</pre>
				{/if}
				{#each runCards as r (r.id)}
					<RunOutcomeCard
						run={r}
						onadjust={(prefix) => {
							text = prefix;
						}}
						ongate={() => (runCards = runCards.filter((x) => x.id !== r.id))}
					/>
				{/each}
				{#if busy}
					<div class="msg m-assistant">
						<span class="msg-role">
							chief{#if status}<span class="muted"> · {status}</span>{/if}
						</span>
						{#if draft}
							<p class="msg-body">{draft}</p>
						{:else}
							<Spinner label="thinking" />
						{/if}
					</div>
				{/if}
			</div>
		</Card>
	{/if}

	{#if blocked}
		<div class="stack">
			<Alert variant="destructive" role="alert">{blocked}</Alert>
			<div class="inline">
				<Button variant="outline" type="button" onclick={connect}>Reconnect</Button>
			</div>
		</div>
	{:else if error}
		<Alert variant="destructive" role="alert">{error}</Alert>
	{/if}

	<form class="composer" onsubmit={send}>
		<FilePalette
			bind:this={paletteEl}
			root={workspaceRoot}
			onpick={pickAttachment}
			onclose={() => taEl?.focus()}
		/>
		<AttachmentChips {attachments} onremove={() => taEl?.focus()} />
		{#if lines.length === 0 && !busy}
			<p class="chat-empty muted">No conversation yet — ask about this item below</p>
		{/if}
		<Textarea
			variant="bare"
			bind:ref={taEl}
			bind:value={text}
			rows={1}
			autoGrow
			maxHeight={160}
			placeholder="Ask about this item, or sharpen the spec… — @ attaches files"
			aria-label="Message the Chief"
			onkeydown={key}
			onpaste={paste}
		></Textarea>
		<div class="composer-bar">
			<span class="spacer"></span>
			{#if busy}
				<button class="ui-send ui-send-stop" type="button" onclick={stop} title="Stop" aria-label="Stop">
					<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
						<rect width="18" height="18" x="3" y="3" rx="2" />
					</svg>
				</button>
			{:else}
				<button class="ui-send" type="submit" disabled={!text.trim() || !connected} title="Send" aria-label="Send">
					<svg
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2.25"
						stroke-linecap="round"
						stroke-linejoin="round"
						aria-hidden="true"
					>
						<path d="m5 12 7-7 7 7" /><path d="M12 19V5" />
					</svg>
				</button>
			{/if}
		</div>
	</form>
	<p class="chat-foot">
		<span>{connected ? 'Connected' : 'Reconnecting…'}</span>
		<span aria-hidden="true">·</span>
		<span>the item's Chief is pi inside this server — it reasons about the spec, it never runs anything</span>
	</p>
</div>
