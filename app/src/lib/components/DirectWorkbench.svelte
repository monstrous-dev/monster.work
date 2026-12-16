<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import { base } from '$app/paths';
	import { ApiError, api, directStreamUrl, pairingToken } from '$lib/client/api';
	import {
		DIRECT_COMMAND_DEFS,
		PI_NOT_AUTHENTICATED,
		type ChatEvent,
		type ChatMessage,
		type ChatRole,
		type DirectCommandDef,
		type RegisteredProject
	} from '$lib/types';
	import type { DirectSessionControl } from '$lib/client/direct-sessions.svelte';
	import { renderLite } from '$lib/client/markdown';
	import Alert from '$lib/components/ui/Alert.svelte';
	import Badge from '$lib/components/ui/Badge.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Spinner from '$lib/components/ui/Spinner.svelte';
	import Textarea from '$lib/components/ui/Textarea.svelte';
	import PreviewStrip from '$lib/components/PreviewStrip.svelte';
	import AttachmentChips from '$lib/components/AttachmentChips.svelte';
	import FilePalette from '$lib/components/FilePalette.svelte';
	import { ComposerAttachments } from '$lib/client/composer-attachments.svelte';

	// The direct workbench (the workbench spec §11.2–11.3), in the SAME design patterns as the
	// managed canvas: a greeting card with the session's ask and starter rows, a borderless
	// transcript, the composer card with tool buttons and the send square, and the same footer
	// line. Only the brains differ — this one edits and runs in the project folder.

	interface Line {
		key: string;
		id: number | null;
		role: ChatRole;
		content: string;
		/** pi's native /command output (2026-12-10): a control frame, styled apart from model text. */
		command?: string;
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
		ctl,
		onbusychange,
		ontitle
	}: {
		/** The armed project this workbench works in. */
		project: RegisteredProject;
		/** Session controls shared with the rail's Sessions panel. */
		ctl: DirectSessionControl;
		/** Reports turn activity, so the mode switch can show its unread dot. */
		onbusychange?: (busy: boolean) => void;
		/** The last user message's first words — the page can show it in the switch label. */
		ontitle?: (title: string) => void;
	} = $props();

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

	// ——— attachments + the @ file panel: shared with every other composer ———
	const attachments = new ComposerAttachments();
	let paletteEl = $state<FilePalette | null>(null);

	const active = $derived(ctl.sessions.find((s) => s.key === ctl.activeKey) ?? null);

	const fromMessage = (m: ChatMessage): Line => ({ key: `m${m.id}`, id: m.id, role: m.role, content: m.content });

	// The empty state's starter rows — the managed canvas's "I want to …" rows, direct edition.
	const STARTERS = [
		{
			label: 'Fix the failing tests',
			row: 'fix the failing tests',
			prompt: 'Run the tests, fix what fails, and say what you changed.'
		},
		{ label: 'Polish the styling', row: 'polish the styling', prompt: 'Improve the styling of this project: ' },
		{ label: 'Add a small feature', row: 'add a small feature', prompt: 'Add a small feature to this project: ' }
	];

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
							? {
									...c,
									phase: 'end',
									ok: event.ok,
									text: event.ok ? label : `${label} — failed`,
									short: detail.split('\n')[0].slice(0, 60) || undefined
								}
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
			case 'command':
				lines = [
					...lines,
					{ key: `cmd${crypto.randomUUID()}`, id: null, role: 'assistant', content: event.text, command: event.command }
				];
				status = null;
				if (event.switched) {
					// The row changed identity (new/resume/fork) — a reconnect replays the switched-to history.
					connect();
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

	$effect(() => {
		ctl.busy = busy;
		ctl.connected = connected;
	});

	function connect() {
		source?.close();
		const key = ctl.activeKey;
		if (!key) return;
		connected = false;
		blocked = null;
		error = null;
		lines = [];
		chips = [];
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

	async function loadSessions() {
		try {
			const r = await api.listDirectSessions(project.id);
			ctl.sessions = r.sessions;
			ctl.ready = true;
			if (!ctl.activeKey && ctl.sessions.length > 0) {
				ctl.activeKey = ctl.sessions[0].key;
				connect();
			}
		} catch (e) {
			ctl.ready = true;
			error = e instanceof Error ? e.message : String(e);
		}
	}

	/** The arm card's one verb: create the project's first session (armedAt rides on it). */
	async function arm() {
		try {
			const r = await api.createDirectSession({ projectId: project.id, title: 'Session 1' });
			ctl.sessions = [r.session, ...ctl.sessions];
			ctl.activeKey = r.session.key;
			ctl.ready = true;
			connect();
		} catch (e) {
			error = e instanceof Error ? e.message : String(e);
		}
	}

	async function newSession() {
		try {
			const n = ctl.sessions.length + 1;
			const r = await api.createDirectSession({ projectId: project.id, title: `Session ${n}` });
			ctl.sessions = [r.session, ...ctl.sessions];
			ctl.activeKey = r.session.key;
			ctl.ready = true;
			connect();
		} catch (e) {
			error = e instanceof Error ? e.message : String(e);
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

	async function switchSession(key: string) {
		if (key === ctl.activeKey) return;
		ctl.renaming = false;
		ctl.activeKey = key;
		connect();
	}

	async function rename() {
		if (!active || !ctl.renameText.trim()) {
			ctl.renaming = false;
			return;
		}
		try {
			const r = await api.renameDirectSession({ key: active.key, title: ctl.renameText.trim() });
			ctl.sessions = ctl.sessions.map((s) => (s.key === r.session.key ? r.session : s));
		} catch (e) {
			error = e instanceof Error ? e.message : String(e);
		} finally {
			ctl.renaming = false;
		}
	}

	async function removeSession() {
		if (!active) return;
		if (!confirm(`Delete "${active.title}" and its transcript? The work it did stays in the project.`)) return;
		try {
			await api.deleteDirectSession(active.key);
			ctl.sessions = ctl.sessions.filter((s) => s.key !== active.key);
			ctl.activeKey = ctl.sessions[0]?.key ?? null;
			if (ctl.activeKey) connect();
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
		const sessionKey = ctl.activeKey;
		if (!value || busy || !sessionKey) return;
		const key = `c${crypto.randomUUID()}`;
		lines.push({ key, id: null, role: 'user', content: value + (attachments.describe() ?? '') });
		ontitle?.(value.slice(0, 40));
		text = '';
		const extras = attachments.payload();
		attachments.clear();
		error = null;
		busy = true;
		onbusychange?.(true);
		try {
			const { message } = await api.sendDirectMessage(sessionKey, { text: value, ...extras });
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
		} finally {
			onbusychange?.(busy);
		}
	}

	async function stop() {
		const key = ctl.activeKey;
		if (!key) return;
		try {
			await api.stopDirectTurn(key);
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
		// the @ file panel claims arrows/enter/tab/esc while it is open — Enter must attach, not send
		if (paletteEl?.handleKey(e)) return;
		if (e.key === '@') {
			// the panel takes over from the caret: it owns the @query state machine from here
			paletteEl?.openAt(taEl);
			return;
		}
		if (paletteOpen) {
			// pi's completion UX: arrows pick, Enter/Tab completes into the composer, Esc dismisses
			// until the query changes. A second Enter sends the completed command.
			if (e.key === 'ArrowDown') {
				e.preventDefault();
				sel = paletteItems.length === 0 ? 0 : (sel + 1) % paletteItems.length;
				return;
			}
			if (e.key === 'ArrowUp') {
				e.preventDefault();
				sel = paletteItems.length === 0 ? 0 : (sel - 1 + paletteItems.length) % paletteItems.length;
				return;
			}
			if (e.key === 'Enter') {
				// Enter EXECUTES the picked command at once — /new + Enter gives the fresh session
				// instantly (2026-12-10 ask), no second keystroke. Bare arg-commands answer with
				// their usage/list (/resume lists, /model lists), so sending immediately is safe.
				e.preventDefault();
				const picked = paletteItems[Math.min(sel, paletteItems.length - 1)];
				if (picked) {
					text = `/${picked.name}`;
					dismissed = true;
					void send();
				}
				return;
			}
			if (e.key === 'Tab') {
				// Tab is the arg-inviting completion: fills "/cmd " and lets the person add args.
				e.preventDefault();
				const picked = paletteItems[Math.min(sel, paletteItems.length - 1)];
				if (picked) completeCommand(picked);
				return;
			}
			if (e.key === 'Escape') {
				e.preventDefault();
				dismissed = true;
				return;
			}
		}
		if (e.key === 'Enter' && !e.shiftKey) {
			e.preventDefault();
			void send();
		}
	}

	// ——— the / command palette (2026-12-10): pi's commands surface as you type the slash ———
	let dismissed = $state(false);
	let sel = $state(0);

	/** The palette shows only while the composer holds exactly a slash-query being typed —
	    a bare "/" lists all of pi's commands. */
	const paletteItems = $derived.by(() => {
		if (!/^\/[a-zA-Z0-9_-]*$/.test(text)) return [];
		const q = text.slice(1).toLowerCase();
		return DIRECT_COMMAND_DEFS.filter((c) => c.name.startsWith(q));
	});
	const paletteOpen = $derived(!dismissed && paletteItems.length > 0);

	$effect(() => {
		// editing the query re-arms the palette after an Escape, and keeps the selection honest
		void text;
		dismissed = false;
		if (sel >= paletteItems.length) sel = 0;
	});

	/** Complete the picked command into the composer: a trailing space invites the args. */
	function completeCommand(c: DirectCommandDef) {
		text = `/${c.name} `;
		sel = 0;
		taEl?.focus();
		taEl?.setSelectionRange(text.length, text.length);
	}

	/** Put words in the composer and set the caret after them — the starters do it. */
	function prefill(prompt: string) {
		text = prompt;
		taEl?.focus();
		taEl?.setSelectionRange(prompt.length, prompt.length);
	}

	function startRename() {
		if (!active) return;
		ctl.renameText = active.title;
		ctl.renaming = true;
	}

	function cancelRename() {
		ctl.renaming = false;
	}

	// The rail panel drives the workbench through the shared control object.
	$effect(() => {
		const c = ctl;
		c.select = (key) => {
			void switchSession(key);
		};
		c.newSession = () => {
			if (c.sessions.length > 0) void newSession();
			else void arm();
		};
		c.startRename = startRename;
		c.rename = () => {
			void rename();
		};
		c.cancelRename = cancelRename;
		c.remove = () => {
			void removeSession();
		};
	});

	function resetForProject() {
		source?.close();
		ctl.sessions = [];
		ctl.activeKey = null;
		ctl.renaming = false;
		ctl.ready = false;
		lines = [];
		chips = [];
		draft = '';
		status = null;
		busy = false;
		connected = false;
		error = null;
		blocked = null;
		void loadSessions();
	}

	// Load the project's sessions on mount and whenever the armed project changes.
	let loadedProjectId: number | null = null;
	$effect(() => {
		const pid = project.id;
		if (loadedProjectId === pid) return;
		loadedProjectId = pid;
		untrack(resetForProject);
	});

	$effect(() => {
		void lines.length;
		void draft;
		logEl?.scrollTo({ top: logEl.scrollHeight, behavior: 'instant' as never });
	});

	onMount(() => () => source?.close());
</script>

{#if !active}
	<div class="bench-arm">
		<!-- the arm gate floats mid-canvas: the one decision on an empty canvas reads at eye
		     level, not pinned top-left above 900px of void (2026-12-08). Spacing rework
		     (2026-12-10): one rhythm — kicker, title, body — then a deliberate silence before
		     the action, so the button reads as the commitment step, not a fourth line of text. -->
		<div class="home-greeting arm">
			<div class="kicker">{project.name}</div>
			<h1>Enable direct mode.</h1>
			<p class="arm-copy muted">
				Direct mode lets the agent read, edit and run code in <span class="mono">{project.path}</span>. Work happens on
				this machine, immediately, without approval gates.
			</p>
			<div class="arm-actions">
				<Button type="button" onclick={arm}>Enable direct mode</Button>
			</div>
			{#if error}<div class="arm-error"><Alert variant="destructive" role="alert">{error}</Alert></div>{/if}
		</div>
	</div>
{:else}
	<div class="bench-log" bind:this={logEl} aria-live="polite">
		{#if lines.length === 0 && !busy}
			<div class="home-greeting bench-greeting">
				<div class="kicker">{active.title}</div>
				<h1>What should it do first?</h1>
				<p class="muted">
					This session works directly in <span class="mono">{project.path}</span> — every message is acted on now. It has
					no approval gates; the undo is git.
				</p>
			</div>
			<div class="home-empty">
				<h2 class="home-ask">Steer the session.</h2>
				<p class="bench-ask-copy">
					Say the next thing. The session reads, edits and runs right here, shows every deed as a chip, and hands off to
					the managed pipeline when the work is ready to file.
				</p>
				<div class="starters">
					{#each STARTERS as s (s.label)}
						<button class="starter" type="button" onclick={() => prefill(s.prompt)}>
							<svg
								width="14"
								height="14"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
								stroke-linecap="round"
								stroke-linejoin="round"
								aria-hidden="true"
							>
								<path d="m9 18 6-6-6-6" />
							</svg>
							<span class="starter-lead">I want to</span>
							<span class="starter-text">{s.row}</span>
						</button>
					{/each}
				</div>
			</div>
		{/if}

		{#each lines as line (line.key)}
			<div class="msg m-{line.command ? 'command' : line.role}">
				{#if line.command}
					<div class="msg-head">
						<span class="msg-role mono">{line.command}</span>
					</div>
					<p class="msg-body mono">{line.content}</p>
				{:else if line.role === 'assistant'}
					<div class="msg-head">
						<span class="msg-role">chief</span>
					</div>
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
					<Badge
						variant="tag"
						class={`tool-chip ${c.phase === 'start' ? 'is-live' : c.phase === 'end' && !c.ok ? 'is-failed' : ''}`}
					>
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
					<span class="msg-role">
						chief{#if status}<span class="muted"> · {status}</span>{/if}
					</span>
				</div>
				{#if draft}
					<!-- eslint-disable-next-line svelte/no-at-html-tags -- markdown-lite: escaped first, then a small safe grammar -->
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
		<FilePalette bind:this={paletteEl} root={project.path} onpick={pickAttachment} onclose={() => taEl?.focus()} />
		<AttachmentChips {attachments} onremove={() => taEl?.focus()} />
		{#if paletteOpen}
			<!-- pi's commands surface as the slash is typed; Enter completes, a second Enter sends -->
			<div class="cmd-palette" role="listbox" aria-label="pi commands">
				{#each paletteItems as c, i (c.name)}
					<button
						type="button"
						role="option"
						aria-selected={i === sel}
						class="cmd-item"
						class:is-sel={i === sel}
						onclick={() => completeCommand(c)}
						onmouseenter={() => (sel = i)}
					>
						<span class="cmd-name mono">
							/{c.name}{#if c.args}<span class="cmd-args">{c.args}</span>{/if}
						</span>
						<span class="cmd-desc">{c.description}</span>
					</button>
				{/each}
			</div>
		{/if}
		<Textarea
			variant="bare"
			bind:ref={taEl}
			bind:value={text}
			rows={1}
			autoGrow
			maxRows={10}
			placeholder="Steer the session… — paste screenshots or type @ to attach files"
			aria-label="Message the direct session"
			onkeydown={key}
			onpaste={paste}
		></Textarea>
		<div class="composer-bar">
			<button
				class="ui-tool-btn"
				type="button"
				onclick={handOff}
				title="File this session's last exchange as a managed work item"
				aria-label="File this session's last exchange as a managed work item"
			>
				<svg
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="1.75"
					stroke-linecap="round"
					stroke-linejoin="round"
					aria-hidden="true"
				>
					<path d="M5 12h14" /><path d="M12 5v14" />
				</svg>
				<span class="ui-tool-label">File this as work</span>
			</button>
			<span class="spacer"></span>
			{#if busy}
				<button class="ui-send ui-send-stop" type="button" onclick={stop} title="Stop" aria-label="Stop the session">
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

	<p class="home-foot">
		<span>{connected ? 'Live' : 'Reconnecting…'}</span>
		<span aria-hidden="true">·</span>
		<span>Enter to send, Shift+Enter for a line</span>
		<span aria-hidden="true">·</span>
		<span>the agent edits files in this project — the undo is git</span>
	</p>
{/if}

<style>
	/* the / command palette (2026-12-10): floats above the composer while a slash-query is typed */
	.cmd-palette {
		position: absolute;
		left: 0;
		right: 0;
		bottom: calc(100% + 6px);
		display: flex;
		flex-direction: column;
		padding: 4px;
		background: hsl(var(--card));
		border: 1px solid hsl(var(--border));
		border-radius: 10px;
		box-shadow: 0 8px 24px hsl(240 6% 10% / 0.14);
		z-index: 30;
		overflow: hidden;
	}

	.cmd-item {
		display: flex;
		align-items: baseline;
		gap: 10px;
		width: 100%;
		text-align: left;
		border: 0;
		background: transparent;
		padding: 7px 10px;
		border-radius: 8px;
		cursor: pointer;
	}

	.cmd-item.is-sel {
		background: hsl(var(--muted) / 0.7);
	}

	.cmd-name {
		font-size: 12.5px;
		color: hsl(var(--foreground));
		white-space: nowrap;
	}

	.cmd-args {
		color: hsl(var(--muted-foreground));
		margin-left: 6px;
	}

	.cmd-desc {
		font-size: 12px;
		color: hsl(var(--muted-foreground));
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	/* the arm gate floats mid-canvas: the one decision reads at eye level on the empty canvas */
	.bench-arm {
		flex: 1;
		min-height: 0;
		display: grid;
		place-items: center;
	}

	.bench-arm .home-greeting {
		width: min(560px, 100%);
		margin: 0;
		/* the decision card's own rhythm (2026-12-10): roomier shell than the chat greeting it
		   borrowed — 28/32 padding, the three text lines tight as one thought, then 28px of
		   deliberate silence before the action row, and the error on its own line after that */
		padding: 28px 32px;
	}
	.bench-arm h1 {
		margin: 6px 0 0;
		font-size: 20px;
		line-height: 28px;
	}
	.arm-copy {
		margin: 8px 0 0;
		font-size: 13.5px;
		line-height: 1.65;
		max-width: 46ch;
	}
	.arm-actions {
		margin-top: 28px;
		display: flex;
		align-items: center;
		gap: 10px;
	}
	.arm-error {
		margin-top: 16px;
	}

	/* EXACTLY the managed chat's transcript scroller: the same 24px turn rhythm, the same
	   left/right gutter, and the shared message rules from app.css (no local overrides) so
	   direct turns sit on the same column as the Chief's. */
	.bench-log {
		flex: 1;
		min-height: 0;
		display: flex;
		flex-direction: column;
		gap: 24px;
		overflow-y: auto;
		overflow-x: hidden;
		/* the shared content line: the box bleeds 14px left of it so the 14px turn-bar gutter hangs
		   inside the scroller and is never clipped (same geometry as .home-log); sp-5 clears the scrollbar */
		margin-left: -14px;
		padding: 0 var(--sp-5) var(--sp-4) 14px;
		scrollbar-width: thin;
		scroll-behavior: smooth;
	}
	/* the scroller already carries the 14px turn-bar gutter — the message text sits on the content line */
	.bench-log :global(.msg) {
		margin-left: 0;
	}
	.bench-greeting {
		margin-bottom: 0;
	}
	.bench-ask-copy {
		font-size: 13px;
		color: hsl(var(--muted-foreground));
	}
</style>
