<script lang="ts">
	import { onMount } from 'svelte';
	import { ApiError, api, chatStreamUrl, pairingToken } from '$lib/client/api';
	import { PI_NOT_AUTHENTICATED, type ChatEvent, type ChatMessage, type ChatRole } from '$lib/types';

	// The work-item conversation (ADR-0020). One EventSource per mount carries everything: the
	// stored history, live deltas, the final reply, errors. A send is optimistic — the line appears
	// at once and is replaced by the persisted message once the POST answers.

	let { publicId }: { publicId: string } = $props();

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
	let source: EventSource | null = null;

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
		lines.push({ key, id: null, role: 'user', content: value });
		text = '';
		error = null;
		busy = true;
		try {
			const { message } = await api.sendMessage(publicId, { text: value });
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
		if (e.key === 'Enter' && !e.shiftKey) {
			e.preventDefault();
			void send();
		}
	}

	// Keep the newest line in view.
	$effect(() => {
		void lines.length;
		void draft;
		logEl?.scrollTo({ top: logEl.scrollHeight });
	});
</script>

<div class="chat">
	<div class="chat-log" bind:this={logEl} aria-live="polite">
		{#if lines.length === 0 && !busy}
			<p class="muted" style="margin:0">
				Nothing said yet. Ask about this item, or ask for a sharper version of the spec.
			</p>
		{/if}
		{#each lines as line (line.key)}
			<div class="msg m-{line.role}">
				<span class="msg-role">{line.role === 'user' ? 'you' : 'manager'}</span>
				<p class="msg-body">{line.content}</p>
			</div>
		{/each}
		{#if busy}
			<div class="msg m-assistant">
				<span class="msg-role">
					manager{#if status}<span class="muted"> · {status}</span>{/if}
				</span>
				{#if draft}
					<p class="msg-body">{draft}</p>
				{:else}
					<span class="typing" aria-label="thinking"></span>
				{/if}
			</div>
		{/if}
	</div>

	{#if blocked}
		<p class="notice error" role="alert">{blocked}</p>
		<div class="inline" style="margin-top:10px">
			<button class="btn" onclick={connect}>Reconnect</button>
		</div>
	{:else if error}
		<p class="notice error" role="alert">{error}</p>
	{/if}

	<form class="chat-composer" onsubmit={send}>
		<textarea bind:value={text} rows="2" placeholder="Ask about this item, or sharpen the spec…" onkeydown={key}
		></textarea>
		{#if busy}
			<button class="btn" type="button" onclick={stop}>Stop</button>
		{:else}
			<button class="btn primary" type="submit" disabled={!text.trim() || !connected}>Send</button>
		{/if}
	</form>
	<p class="chat-foot muted">
		{#if !connected}Stream reconnecting…{:else}Live ·{/if}
		the manager is pi running inside this server, with no tools — it reasons about the spec, it never runs anything.
	</p>
</div>
