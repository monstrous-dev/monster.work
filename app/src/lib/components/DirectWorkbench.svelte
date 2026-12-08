<script lang="ts">
	import { onMount } from 'svelte';
	import { base } from '$app/paths';
	import { ApiError, api, directStreamUrl, pairingToken } from '$lib/client/api';
	import { PI_NOT_AUTHENTICATED, type ChatEvent, type ChatMessage, type ChatRole, type DirectSessionRow, type RegisteredProject } from '$lib/types';
	import { renderLite } from '$lib/client/markdown';
	import Alert from '$lib/components/ui/Alert.svelte';
	import Badge from '$lib/components/ui/Badge.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Spinner from '$lib/components/ui/Spinner.svelte';
	import PreviewStrip from '$lib/components/PreviewStrip.svelte';

	// The direct workbench (the workbench spec §11.2–11.3): a full coding agent in the project
	// folder, steered per message. Same chat machinery as the home conductor, pointed at named
	// per-project sessions — arm card first, session switcher above the transcript, action chips
	// for every read/edit/bash call, a stop for the running turn, and the preview strip beneath.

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
		short?: string;
	}

	let {
		project,
		onbusychange,
		ontitle
	}: {
		/** The armed project this workbench works in. */
		project: RegisteredProject;
		/** Reports turn activity, so the mode switch can show its unread dot. */
		onbusychange?: (busy: boolean) => void;
		/** The last user message's first words — the page can show it in the switch label. */
		ontitle?: (title: string) => void;
	} = $props();

	let sessions = $state<DirectSessionRow[]>([]);
	let activeKey = $state<string | null>(null);
	let renaming = $state(false);
	let renameText = $state('');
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
	let openedFiles = $state<string[]>([]);
	let handoffNote = $state<string | null>(null);

	const active = $derived(sessions.find((s) => s.key === activeKey) ?? null);

	const fromMessage = (m: ChatMessage): Line => ({ key: `m${m.id}`, id: m.id, role: m.role, content: m.content });

	const TOOL_LABEL: Record<string, string> = {
		read: 'read',
		edit: 'edited',
		write: 'wrote',
		bash: 'ran'
	};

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
			case 'tool': {
				const label = TOOL_LABEL[event.toolName] ?? event.toolName;
				const detail = event.detail ?? '';
				const existing = chips.find((c) => c.key === event.toolCallId);
				if (event.phase === 'start') {
					if (!existing)
						chips.push({ key: event.toolCallId, phase: 'start', tool: event.toolName, ok: true, text: label });
				} else {
					// A read/edit of a project file offers itself as a preview tab (locked decision 4).
					const file = /(?:^|\s)([\w./\\-]+\.(?:md|markdown|html?|json|txt))\b/.exec(detail)?.[1];
					if (event.ok && file && !openedFiles.includes(file)) openedFiles = [...openedFiles, file];
					chips = chips.map((c) =>
						c.key === event.toolCallId
							? { ...c, phase: 'end', ok: event.ok, text: event.ok ? label : `${label} — failed`, short: detail.split('\n')[0].slice(0, 60) || undefined }
							: c
					);
				}
				break;
			}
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
		if (!activeKey) return;
		connected = false;
		blocked = null;
		error = null;
		lines = [];
		chips = [];
		draft = '';
		status = null;
		busy = false;
		const es = new EventSource(directStreamUrl(activeKey, { token: pairingToken() }));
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

	async function loadSessions() {
		try {
			const r = await api.listDirectSessions(project.id);
			sessions = r.sessions;
			if (!activeKey && sessions.length > 0) {
				activeKey = sessions[0].key;
				connect();
			}
		} catch (e) {
			error = e instanceof Error ? e.message : String(e);
		}
	}

	/** The arm card's one verb: create the project's first session (armedAt rides on it). */
	async function arm() {
		try {
			const r = await api.createDirectSession({ projectId: project.id, title: 'Session 1' });
			sessions = [r.session, ...sessions];
			activeKey = r.session.key;
			connect();
		} catch (e) {
			error = e instanceof Error ? e.message : String(e);
		}
	}

	async function newSession() {
		try {
			const n = sessions.length + 1;
			const r = await api.createDirectSession({ projectId: project.id, title: `Session ${n}` });
			sessions = [r.session, ...sessions];
			activeKey = r.session.key;
			connect();
		} catch (e) {
			error = e instanceof Error ? e.message : String(e);
		}
	}

	async function switchSession(key: string) {
		if (key === activeKey) return;
		activeKey = key;
		connect();
	}

	async function rename() {
		if (!active || !renameText.trim()) {
			renaming = false;
			return;
		}
		try {
			const r = await api.renameDirectSession({ key: active.key, title: renameText.trim() });
			sessions = sessions.map((s) => (s.key === r.session.key ? r.session : s));
		} catch (e) {
			error = e instanceof Error ? e.message : String(e);
		} finally {
			renaming = false;
		}
	}

	async function removeSession() {
		if (!active) return;
		if (!confirm(`Delete "${active.title}" and its transcript? The work it did stays in the project.`)) return;
		try {
			await api.deleteDirectSession(active.key);
			sessions = sessions.filter((s) => s.key !== active.key);
			activeKey = sessions[0]?.key ?? null;
			if (activeKey) connect();
			else {
				source?.close();
				lines = [];
			}
		} catch (e) {
			error = e instanceof Error ? e.message : String(e);
		}
	}

	async function send(e?: SubmitEvent) {
		e?.preventDefault();
		const value = text.trim();
		if (!value || busy || !activeKey) return;
		const key = `c${crypto.randomUUID()}`;
		lines.push({ key, id: null, role: 'user', content: value });
		ontitle?.(value.slice(0, 40));
		text = '';
		error = null;
		busy = true;
		onbusychange?.(true);
		try {
			const { message } = await api.sendDirectMessage(activeKey, { text: value });
			lines = lines.filter((l) => l.key !== key && l.id !== message.id);
			lines.push(fromMessage(message));
		} catch (e) {
			lines = lines.filter((l) => l.key !== key);
			if (e instanceof ApiError && e.body && typeof e.body === 'object' && 'code' in e.body && e.body.code === PI_NOT_AUTHENTICATED) {
				blocked = e.message;
			} else {
				error = e instanceof Error ? e.message : String(e);
			}
			if (!(e instanceof ApiError && e.status === 409)) busy = false;
		} finally {
			onbusychange?.(busy);
		}
	}

	async function stop() {
		if (!activeKey) return;
		try {
			await api.stopDirectTurn(activeKey);
		} catch (e) {
			error = e instanceof Error ? e.message : String(e);
		}
	}

	/** The hand-off: the direct session's last exchange becomes a filed, managed work item. */
	async function handOff() {
		if (!active) return;
		const last = [...lines].reverse().find((l) => l.role === 'assistant')?.content ?? '';
		try {
			const r = await api.createIntake({
				title: active.title,
				spec: last ? `Hand-off from the direct session "${active.title}":\n\n${last}` : active.title,
				targetProject: project.path
			});
			handoffNote = `Filed as /work/${r.publicId} — it now goes through the managed pipeline (classify → run → gates).`;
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

	function startRename() {
		if (!active) return;
		renameText = active.title;
		renaming = true;
	}

	$effect(() => {
		void lines.length;
		void draft;
		logEl?.scrollTo({ top: logEl.scrollHeight, behavior: 'instant' as never });
	});

	onMount(() => {
		void loadSessions();
		return () => source?.close();
	});
</script>

{#if !active}
	<!-- The arm card: direct mode's one explicit gate (spec §11.2) -->
	<div class="arm">
		<h2 class="arm-title">Enable direct mode for {project.name}?</h2>
		<p class="arm-copy">
			Direct mode lets the agent read, edit and run code in <span class="mono">{project.path}</span>. Work happens on
			this machine, immediately, without approval gates. Enable for this project?
		</p>
		<div class="arm-actions">
			<Button type="button" onclick={arm}>Enable direct mode</Button>
		</div>
		{#if error}<Alert variant="destructive" role="alert">{error}</Alert>{/if}
	</div>
{:else}
	<div class="bench-head">
		{#if renaming}
			<input
				class="bench-rename mono"
				bind:value={renameText}
				onkeydown={(e) => {
					if (e.key === 'Enter') void rename();
					if (e.key === 'Escape') renaming = false;
				}}
				aria-label="Session title"
			/>
			<Button size="sm" type="button" onclick={rename}>Save</Button>
		{:else}
			<select
				class="bench-sessions mono"
				value={activeKey}
				onchange={(e) => void switchSession((e.target as HTMLSelectElement).value)}
				aria-label="Direct sessions"
			>
				{#each sessions as s (s.key)}
					<option value={s.key}>{s.title}</option>
				{/each}
			</select>
			<Button size="sm" variant="link" type="button" onclick={startRename}>rename</Button>
		{/if}
		<Button size="sm" variant="link" type="button" onclick={newSession}>+ new session</Button>
		<Button size="sm" variant="link" type="button" onclick={removeSession}>delete</Button>
		{#if connected}<span class="bench-live">live</span>{:else}<Spinner size="dots" label="connecting" />{/if}
	</div>

	<div class="bench-log" bind:this={logEl} aria-live="polite">
		{#if lines.length === 0 && !busy}
			<p class="bench-empty muted">
				This session works directly in <span class="mono">{project.path}</span> — every message is acted on now. It has
				no approval gates; the undo is git.
			</p>
		{/if}

		{#each lines as line (line.key)}
			<div class="msg m-{line.role}">
				{#if line.role === 'assistant'}
					<div class="msg-body lite">
						<!-- eslint-disable-next-line svelte/no-at-html-tags -- markdown-lite: escaped first, then a small safe grammar -->
						{@html renderLite(line.content, base, () => null)}
					</div>
				{:else}
					<span class="msg-role">you</span>
					<p class="msg-body">{line.content}</p>
				{/if}
			</div>
		{/each}

		{#if chips.length > 0}
			<div class="chips">
				{#each chips as c (c.key)}
					<Badge variant="tag" class={`tool-chip ${c.phase === 'start' ? 'is-live' : c.phase === 'end' && !c.ok ? 'is-failed' : ''}`}>
						<span class="chip-dot" aria-hidden="true"></span>
						{c.text}
						{#if c.short}<span class="chip-short mono">{c.short}</span>{/if}
					</Badge>
				{/each}
			</div>
		{/if}

		{#if busy}
			<div class="msg m-assistant">
				<div class="msg-head">
					<span class="msg-role">agent{#if status}<span class="muted"> · {status}</span>{/if}</span>
					<Button size="sm" variant="outline" type="button" onclick={stop}>Stop</Button>
				</div>
				{#if draft}
					<!-- eslint-disable-next-line svelte/no-at-html-tags -- markdown-lite: escaped first -->
					<div class="msg-body lite">{@html renderLite(draft, base, () => null)}</div>
				{:else}
					<Spinner label="working" />
				{/if}
			</div>
		{/if}
	</div>

	{#if blocked}
		<Alert variant="destructive" role="alert">{blocked}</Alert>
	{:else if error}
		<Alert variant="destructive" role="alert" style="margin-bottom:8px">{error}</Alert>
	{/if}
	{#if handoffNote}
		<Alert variant="ok" role="status">{handoffNote}</Alert>
	{/if}

	<PreviewStrip {project} {openedFiles} />

	<form class="composer" onsubmit={send}>
		<textarea
			class="bench-input mono"
			bind:this={taEl}
			bind:value={text}
			rows="2"
			placeholder="Steer the session — it acts on this now…"
			aria-label="Message the direct session"
			onkeydown={key}
		></textarea>
		<div class="composer-bar">
			<Button size="sm" variant="link" type="button" onclick={handOff}>File this as work…</Button>
			<Button type="submit" disabled={busy || !text.trim()}>Send</Button>
		</div>
	</form>
{/if}

<style>
	.arm {
		border: 1px solid hsl(var(--border));
		border-radius: 12px;
		padding: 18px;
		margin: auto 0;
	}
	.arm-title {
		margin: 0 0 8px;
		font-size: 17px;
	}
	.arm-copy {
		font-size: 13.5px;
		color: hsl(var(--muted-foreground));
	}
	.arm-actions {
		margin-top: 12px;
	}
	.bench-head {
		display: flex;
		align-items: center;
		gap: 8px;
		margin-bottom: 8px;
	}
	.bench-sessions,
	.bench-rename {
		border: 1px solid hsl(var(--border));
		border-radius: 8px;
		background: hsl(var(--muted) / 0.4);
		padding: 4px 8px;
		font-size: 12.5px;
		color: hsl(var(--foreground));
	}
	.bench-live {
		margin-left: auto;
		font-size: 11px;
		color: hsl(var(--muted-foreground));
	}
	.bench-log {
		flex: 1;
		overflow-y: auto;
		border: 1px solid hsl(var(--border));
		border-radius: 10px;
		padding: 12px;
		min-height: 200px;
	}
	.bench-empty {
		font-size: 13px;
	}
	.bench-input {
		width: 100%;
		border: 1px solid hsl(var(--border));
		border-radius: 10px;
		background: hsl(var(--muted) / 0.3);
		padding: 8px 10px;
		font-size: 13px;
		color: hsl(var(--foreground));
		resize: vertical;
	}
	.msg {
		margin: 10px 0;
	}
	.msg-role {
		font-size: 11px;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		color: hsl(var(--muted-foreground));
	}
	.msg-body {
		margin: 4px 0 0;
		font-size: 13.5px;
		white-space: pre-wrap;
	}
	.chips {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		margin: 8px 0;
	}
	.composer {
		margin-top: 8px;
	}
	.composer-bar {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-top: 6px;
	}
</style>
