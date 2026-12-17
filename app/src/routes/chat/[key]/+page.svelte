<script lang="ts">
	import { base } from '$app/paths';
	import { ApiError, api, directStreamUrl, pairingToken } from '$lib/client/api';
	import { PI_NOT_AUTHENTICATED, type ChatEvent, type ChatMessage, type ChatRole } from '$lib/types';
	import { renderLite } from '$lib/client/markdown';
	import Alert from '$lib/components/ui/Alert.svelte';
	import Badge from '$lib/components/ui/Badge.svelte';
	import Card from '$lib/components/ui/Card.svelte';
	import PageRail from '$lib/components/PageRail.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Textarea from '$lib/components/ui/Textarea.svelte';

	// The session chat (2026-12-15): the fork of a run's worker pi session, in the same design
	// patterns as the chief's canvas — a borderless transcript, the composer card with the send
	// square, the same footer line. The transcript replays the fork's full worker history (the
	// file is the transcript); a send continues the session in the project folder.

	interface Line {
		key: string;
		id: number | null;
		role: ChatRole;
		content: string;
	}

	let { data }: { data: { info: { session: { key: string; title: string } } | null; error: string | null } } = $props();

	const key = $derived(data.info?.session.key ?? '');
	const title = $derived(data.info?.session.title ?? 'Session chat');

	let lines = $state<Line[]>([]);
	let text = $state('');
	let draft = $state('');
	let status = $state<string | null>(null);
	let busy = $state(false);
	let connected = $state(false);
	let error = $state<string | null>(null);
	let blocked = $state<string | null>(null);
	let logEl = $state<HTMLElement | null>(null);
	let taEl = $state<HTMLTextAreaElement | null>(null);
	let source: EventSource | null = null;

	const fromMessage = (m: ChatMessage): Line => ({ key: `m${m.id}`, id: m.id, role: m.role, content: m.content });

	function handle(event: ChatEvent) {
		switch (event.type) {
			case 'history':
				lines = [...event.messages.map(fromMessage), ...lines.filter((l) => l.id === null)];
				break;
			case 'user':
				if (!lines.some((l) => l.id === event.message.id)) lines.push(fromMessage(event.message));
				break;
			case 'delta':
				draft += event.text;
				busy = true;
				break;
			case 'status':
				status = event.text;
				break;
			case 'assistant':
				if (!lines.some((l) => l.id === event.message.id)) lines.push(fromMessage(event.message));
				draft = '';
				status = null;
				break;
			case 'error':
				if (event.code === PI_NOT_AUTHENTICATED) {
					blocked = event.message;
					source?.close();
					connected = false;
				} else {
					error = event.message;
				}
				break;
			case 'command':
				lines = [...lines, { key: `cmd${crypto.randomUUID()}`, id: null, role: 'assistant', content: event.text }];
				status = null;
				break;
			case 'done':
				busy = false;
				draft = '';
				status = null;
				break;
			case 'ready':
				connected = true;
				break;
		}
	}

	function connect() {
		source?.close();
		if (!key) return;
		connected = false;
		blocked = null;
		error = null;
		lines = [];
		draft = '';
		status = null;
		busy = false;
		const es = new EventSource(directStreamUrl(key, { token: pairingToken() }));
		source = es;
		es.onopen = () => (connected = true);
		es.onerror = () => (connected = false);
		es.onmessage = (e) => {
			try {
				handle(JSON.parse(e.data) as ChatEvent);
			} catch {
				/* a malformed frame is dropped; the next one carries on */
			}
		};
	}

	async function send() {
		const body = text.trim();
		if (!body || busy || !key) return;
		text = '';
		error = null;
		lines.push({ key: `local${Date.now()}`, id: null, role: 'user', content: body });
		busy = true;
		try {
			const { message } = await api.sendDirectMessage(key, { text: body });
			if (!lines.some((l) => l.id === message.id)) lines.push(fromMessage(message));
		} catch (e) {
			error = e instanceof ApiError ? e.message : String(e);
			busy = false;
		}
	}

	async function stop() {
		if (!key) return;
		try {
			await api.stopDirectTurn(key);
		} catch (e) {
			error = e instanceof ApiError ? e.message : String(e);
		}
	}

	function onKey(e: KeyboardEvent) {
		if (e.key === 'Enter' && !e.shiftKey) {
			e.preventDefault();
			void send();
		}
	}

	$effect(() => {
		if (key) connect();
		return () => source?.close();
	});

	$effect(() => {
		if (logEl) logEl.scrollTop = logEl.scrollHeight;
	});
</script>

<svelte:head>
	<title>{title} · monster.work</title>
</svelte:head>

<div class="chat-page">
	<header class="page-head">
		<h1 class="page-title">{title}</h1>
	</header>

	{#if data.error}
		<Alert variant="destructive" role="alert">{data.error}</Alert>
	{:else if blocked}
		<Alert variant="destructive" role="alert">{blocked}</Alert>
	{/if}
	{#if error}<Alert variant="destructive" role="alert">{error}</Alert>{/if}

	<div class="chat-log" bind:this={logEl} aria-label="Session transcript" aria-live="polite">
		{#each lines as line (line.key)}
			<div class="chat-line is-{line.role}">
				<div class="chat-head">
					<span class="chat-sender">{line.role === 'user' ? 'You' : 'Session'}</span>
				</div>
				<!-- eslint-disable-next-line svelte/no-at-html-tags -- markdown-lite escapes first -->
				<div class="chat-text">{@html renderLite(line.content, base)}</div>
			</div>
		{/each}
		{#if draft}
			<div class="chat-line is-assistant is-draft">
				<div class="chat-head"><span class="chat-sender">Session</span></div>
				<div class="chat-text">{draft}</div>
			</div>
		{/if}
		{#if status}<p class="chat-status muted">{status}</p>{/if}
		{#if lines.length === 0 && !draft && !status && connected}
			<p class="chat-empty muted">The transcript is loading — the seed carries the run's whole history.</p>
		{/if}
	</div>

	<div class="chat-composer">
		<Textarea
			bind:value={text}
			bind:ref={taEl}
			placeholder="Continue this session…"
			rows={2}
			onkeydown={onKey}
			disabled={!!blocked}
			aria-label="Message the session"
		/>
		<div class="chat-composer-row">
			<span class="muted chat-keys">Enter to send · Shift+Enter for a line</span>
			{#if busy}
				<Button variant="outline" size="sm" type="button" onclick={stop}>Stop</Button>
			{/if}
			<Button type="button" onclick={send} disabled={busy || !text.trim() || !!blocked}>Send</Button>
		</div>
	</div>

	<p class="chat-foot mono">the seed carries the run's full history — turns here never touch the run's own record</p>
</div>

<PageRail label="Session">
	<div class="rail">
		<Card kicker="Session" compact>
			<Badge variant="outline" class="ui-mono">{connected ? 'connected' : blocked ? 'blocked' : 'connecting…'}</Badge>
			<p class="muted">
				the run's worker session, seeded with its full transcript — sending continues it in the project folder
			</p>
		</Card>
	</div>
</PageRail>

<style>
	/* the page's own column inside the layout's main (the shared 24px page rhythm kept) */
	.chat-page {
		display: flex;
		flex-direction: column;
		gap: var(--sp-6);
		max-width: 900px;
	}
	.chat-log {
		display: flex;
		flex-direction: column;
		gap: 16px;
		margin-top: 24px;
		padding: 16px 0 24px;
		min-height: 320px;
		max-height: calc(100vh - 340px);
		overflow-y: auto;
	}
	.chat-line.is-user {
		align-self: flex-end;
		max-width: 78%;
		background: hsl(var(--secondary));
		border: 1px solid hsl(var(--border));
		border-radius: 12px 12px 3px 12px;
		padding: 8px 12px;
	}
	.chat-line.is-assistant {
		align-self: flex-start;
		max-width: 92%;
	}
	.chat-line.is-draft {
		opacity: 0.75;
	}
	.chat-head {
		margin-bottom: 3px;
	}
	.chat-sender {
		font: 500 11px/1 var(--font-mono);
		letter-spacing: 0.02em;
		color: hsl(var(--muted-foreground));
	}
	.chat-text {
		font-size: 13.5px;
		line-height: 1.6;
		color: hsl(var(--foreground));
		overflow-wrap: anywhere;
	}
	.chat-status {
		font-size: 12px;
	}
	.chat-empty {
		font-size: 12.5px;
	}
	.chat-composer {
		border: 1px solid hsl(var(--border));
		border-radius: var(--radius);
		background: hsl(var(--card));
		padding: 10px 12px;
	}
	.chat-composer-row {
		display: flex;
		align-items: center;
		gap: 10px;
		margin-top: 8px;
	}
	.chat-composer-row :global(.chat-keys) {
		margin-right: auto;
		font-size: 11px;
	}
	.chat-foot {
		margin-top: 10px;
		font-size: 10.5px;
		color: hsl(var(--muted-foreground));
	}
</style>
