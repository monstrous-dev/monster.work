<script lang="ts">
	import { onMount } from 'svelte';
	import { base, resolve } from '$app/paths';
	import { ApiError, api, homeStreamUrl, pairingToken } from '$lib/client/api';
	import { PI_NOT_AUTHENTICATED, type ChatEvent, type ChatMessage, type ChatRole } from '$lib/types';
	import { renderLite } from '$lib/client/markdown';

	// The chat-first homepage: one persistent conversation with the conductor — pi running inside
	// this server with five tools (ledger, list, read, file, run). Every tool call is an action chip
	// that links to what it did; the board lives in the rail, one click away. One EventSource per
	// mount carries history, deltas, chips, the final reply and errors.

	interface Line {
		key: string;
		id: number | null;
		role: ChatRole;
		content: string;
	}
	interface Chip {
		key: string;
		phase: 'start' | 'end';
		tool: string;
		ok: boolean;
		text: string;
		href: string | null;
		short?: string;
	}

	let { data }: { data: { board: import('$lib/types').BoardCounts | null } } = $props();
	const board = $derived(
		data.board ?? {
			captured: 0,
			classifying: 0,
			queued: 0,
			running: 0,
			review: 0,
			done: 0,
			failed: 0,
			dropped: 0,
			total: 0,
			unread: 0
		}
	);

	const fromMessage = (m: ChatMessage): Line => ({ key: `m${m.id}`, id: m.id, role: m.role, content: m.content });

	let lines = $state<Line[]>([]);
	let chips = $state<Chip[]>([]);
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
	let copiedKey = $state<string | null>(null);

	const STARTERS = [
		{ label: 'What is on my plate?', prompt: 'What is on my plate right now? Summarize the board.' },
		{ label: 'File a bug', prompt: 'File a bug: ' },
		{ label: 'Draft a feature', prompt: 'Help me write up a feature. It is: ' },
		{ label: 'What failed recently?', prompt: 'Which items failed their last run, and why?' }
	];

	const TOOL_LABEL: Record<string, string> = {
		ledger_summary: 'read the ledger',
		list_items: 'listed items',
		get_item: 'read item',
		file_work: 'filed work',
		set_delivery: 'set the delivery',
		run_item: 'started a run'
	};

	/** The item link a tool result carries, when it carries one (/work/<publicId>). */
	function hrefFrom(detail: string | undefined): string | null {
		const m = /\/work\/([A-Za-z0-9-]+)/.exec(detail ?? '');
		return m ? resolve(`/work/${m[1]}`) : null;
	}

	function upsert(message: ChatMessage) {
		if (lines.some((l) => l.id === message.id)) return;
		lines.push(fromMessage(message));
	}

	function handle(event: ChatEvent) {
		switch (event.type) {
			case 'history':
				lines = [...event.messages.map(fromMessage), ...lines.filter((l) => l.id === null)];
				chips = chips.filter((c) => c.phase === 'start');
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
			case 'tool': {
				const label = TOOL_LABEL[event.toolName] ?? event.toolName;
				const existing = chips.find((c) => c.key === event.toolCallId);
				if (event.phase === 'start') {
					if (!existing)
						chips.push({
							key: event.toolCallId,
							phase: 'start',
							tool: event.toolName,
							ok: true,
							text: label,
							href: null
						});
				} else {
					const short = (event.detail ?? '').split('\n')[0].slice(0, 90);
					chips = chips.map((c) =>
						c.key === event.toolCallId
							? {
									...c,
									phase: 'end',
									ok: event.ok,
									text: event.ok ? label : `${label} — failed`,
									href: event.ok ? hrefFrom(event.detail) : null,
									short
								}
							: c
					);
					if (!existing) {
						chips.push({
							key: event.toolCallId,
							phase: 'end',
							tool: event.toolName,
							ok: event.ok,
							text: event.ok ? label : `${label} — failed`,
							href: event.ok ? hrefFrom(event.detail) : null,
							short
						});
					}
				}
				break;
			}
			case 'assistant':
				upsert(event.message);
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
		const es = new EventSource(homeStreamUrl({ token: pairingToken() }));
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
			const { message } = await api.sendHomeMessage({ text: value });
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
			if (!(e instanceof ApiError && e.status === 409)) busy = false;
		}
	}

	async function stop() {
		try {
			await api.stopHomeChat();
		} catch (e) {
			error = e instanceof Error ? e.message : String(e);
		}
	}

	function starter(prompt: string) {
		text = prompt;
		taEl?.focus();
		taEl?.setSelectionRange(prompt.length, prompt.length);
	}

	function key(e: KeyboardEvent) {
		if (e.key === 'Enter' && !e.shiftKey) {
			e.preventDefault();
			void send();
		}
	}

	async function copy(line: Line) {
		try {
			await navigator.clipboard.writeText(line.content);
			copiedKey = line.key;
			setTimeout(() => (copiedKey = null), 1200);
		} catch {
			/* clipboard unavailable — nothing to show */
		}
	}

	// The composer grows with its content (capped), and the newest line stays in view.
	$effect(() => {
		void text;
		if (taEl) {
			taEl.style.height = 'auto';
			taEl.style.height = `${Math.min(taEl.scrollHeight, 220)}px`;
		}
	});
	$effect(() => {
		void lines.length;
		void draft;
		logEl?.scrollTo({ top: logEl.scrollHeight });
	});
</script>

<svelte:head>
	<title>monster.work</title>
</svelte:head>

<div class="home">
	<section class="home-main">
		<div class="home-log" bind:this={logEl} aria-live="polite">
			{#if lines.length === 0 && !busy}
				<div class="home-empty">
					<h1>Tell the conductor what is on your mind.</h1>
					<p>
						It sees your ledger, files work with you, chooses how it is delivered and starts zeroshot runs — pi running
						inside this server, with tools for exactly that and nothing else.
					</p>
					<div class="starters">
						{#each STARTERS as s (s.label)}
							<button class="starter" type="button" onclick={() => starter(s.prompt)}>{s.label}</button>
						{/each}
					</div>
				</div>
			{/if}

			{#each lines as line (line.key)}
				<div class="msg m-{line.role}">
					<span class="msg-role">{line.role === 'user' ? 'you' : 'conductor'}</span>
					{#if line.role === 'assistant'}
						<div class="msg-body lite">
							<!-- eslint-disable-next-line svelte/no-at-html-tags -- markdown-lite: escaped first, then a small safe grammar -->
							{@html renderLite(line.content, base)}
						</div>
					{:else}
						<p class="msg-body">{line.content}</p>
					{/if}
					{#if line.role === 'assistant'}
						<button class="copy" type="button" title="Copy" onclick={() => copy(line)}>
							{copiedKey === line.key ? 'copied' : 'copy'}
						</button>
					{/if}
				</div>
			{/each}

			{#if chips.length > 0}
				<div class="chips">
					{#each chips as c (c.key)}
						<span class="chip tool {c.phase} {c.ok ? '' : 'bad'}">
							<span class="chip-dot" aria-hidden="true"></span>
							{#if c.href}<a href={c.href}>{c.text}</a>{:else}{c.text}{/if}
							{#if c.short}<span class="chip-short">{c.short}</span>{/if}
						</span>
					{/each}
				</div>
			{/if}

			{#if busy}
				<div class="msg m-assistant">
					<span class="msg-role">
						conductor{#if status}<span class="muted"> · {status}</span>{/if}
					</span>
					{#if draft}
						<!-- eslint-disable-next-line svelte/no-at-html-tags -- markdown-lite: escaped first, then a small safe grammar -->
						<div class="msg-body lite">{@html renderLite(draft, base)}</div>
					{:else}
						<span class="typing" aria-label="thinking"></span>
					{/if}
				</div>
			{/if}
		</div>

		{#if blocked}
			<p class="notice error" role="alert">{blocked}</p>
			<div class="inline" style="margin:8px 0 0">
				<button class="btn" onclick={connect}>Reconnect</button>
			</div>
		{:else if error}
			<p class="notice error" role="alert">{error}</p>
		{/if}

		<form class="home-composer" onsubmit={send}>
			<textarea
				bind:this={taEl}
				bind:value={text}
				rows="1"
				placeholder="Describe work, ask about the board, or say “run it”…"
				onkeydown={key}></textarea>
			{#if busy}
				<button class="btn" type="button" onclick={stop}>Stop</button>
			{:else}
				<button class="btn primary" type="submit" disabled={!text.trim() || !connected}>Send</button>
			{/if}
		</form>
		<p class="home-foot muted">
			<span class="dot {connected ? 'up' : ''}"></span>
			{#if connected}live{:else}reconnecting…{/if}
			· Enter to send, Shift+Enter for a line · the conductor never edits files — work runs in zeroshot clusters
		</p>
	</section>

	<aside class="home-rail">
		<div class="rail-block">
			<div class="rail-kicker">Inbox</div>
			<a class="rail-row" href={resolve('/inbox')}>Mailbox <span class="chip">{board.unread}</span></a>
			<div class="rail-grid">
				<a href={resolve('/inbox?tab=open')}>open <b>{board.captured + board.classifying + board.queued}</b></a>
				<a href={resolve('/inbox?tab=in-progress')}>running <b>{board.running}</b></a>
				<a href={resolve('/inbox?tab=in-review')}>in review <b>{board.review}</b></a>
				<a href={resolve('/inbox?tab=errors')}>errors <b>{board.failed}</b></a>
				<a href={resolve('/inbox?tab=done')}>done <b>{board.done}</b></a>
				<a href={resolve('/inbox?tab=closed')}>closed <b>{board.dropped}</b></a>
			</div>
		</div>
		<div class="rail-block">
			<div class="rail-kicker">Shortcuts</div>
			<a class="rail-row" href={resolve('/inbox/new')}>New item</a>
			<a class="rail-row" href={resolve('/settings')}>Settings &amp; system check</a>
		</div>
	</aside>
</div>
