<script lang="ts">
	import { onMount } from 'svelte';
	import { base, resolve } from '$app/paths';
	import { ApiError, api, homeStreamUrl, pairingToken } from '$lib/client/api';
	import { normalizeBoard } from '$lib/client/board';
	import { PI_NOT_AUTHENTICATED, type ChatEvent, type ChatMessage, type ChatRole } from '$lib/types';
	import { renderLite } from '$lib/client/markdown';
	import { railCol, toggleRailCol } from '$lib/client/railcol.svelte';
	import Alert from '$lib/components/ui/Alert.svelte';
	import Badge from '$lib/components/ui/Badge.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Spinner from '$lib/components/ui/Spinner.svelte';
	import Textarea from '$lib/components/ui/Textarea.svelte';
	import Rail from '$lib/components/Rail.svelte';
	import SessionDrawer from '$lib/components/SessionDrawer.svelte';
	import AttachmentChips from '$lib/components/AttachmentChips.svelte';
	import FilePalette from '$lib/components/FilePalette.svelte';
	import { ComposerAttachments } from '$lib/client/composer-attachments.svelte';
	import ModeSwitch from '$lib/components/ModeSwitch.svelte';
	import ProjectPicker from '$lib/components/ProjectPicker.svelte';
	import DirectWorkbench from '$lib/components/DirectWorkbench.svelte';
	import DirectSessionsPanel from '$lib/components/DirectSessionsPanel.svelte';
	import { DirectSessionControl } from '$lib/client/direct-sessions.svelte';
	import PreviewStrip from '$lib/components/PreviewStrip.svelte';
	import RunOutcomeCard from '$lib/components/RunOutcomeCard.svelte';
	import type { RegisteredProject, RunSummary } from '$lib/types';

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

	// The board is a hint the load brought (null while it is out, or when it failed: the hosted
	// SPA's gate covers that case). "A clean ledger" is only ever said after a load that answered
	// zero — never over a missing answer (gauntlet r4, A3).
	let { data }: { data: { board: import('$lib/types').BoardCounts | null } } = $props();
	const board = $derived(data.board ? normalizeBoard(data.board) : null);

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
	let sessionsOpen = $state(false);
	let copiedKey = $state<string | null>(null);

	// ——— attachments + the @ file panel: shared with every other composer ———
	const attachments = new ComposerAttachments();
	let paletteEl = $state<FilePalette | null>(null);
	/** Registered projects, as pickable roots for the @ panel (the conductor has no single workspace). */
	let projectRoots = $state<Array<{ name: string; path: string }>>([]);

	// ——— The workbench: direct | managed (the workbench spec §11.1) ———
	// One canvas, two brains. Managed boots every time (locked decision); switching to direct is
	// deliberate and needs a project. The unread dots say the hidden brain moved while you were
	// away — the mailbox pattern, one dot per side.
	let mode = $state<'managed' | 'direct'>('managed');
	let previewProject = $state<RegisteredProject | null>(null);
	let pickerOpen = $state(false);
	let directBusy = $state(false);
	// The direct workbench's sessions live in the rail's Sessions panel; the workbench binds
	// the actions and streams for the selected session through this shared control object.
	const directCtl = new DirectSessionControl();
	let unreadDirect = $state(false);
	let unreadManaged = $state(false);
	let runCards = $state<RunSummary[]>([]);

	function switchMode(next: 'managed' | 'direct') {
		if (next === mode) return;
		if (mode === 'direct' && directBusy) unreadDirect = true;
		if (mode === 'managed' && busy) unreadManaged = true;
		mode = next;
		if (mode === 'direct') {
			unreadDirect = false;
			// Direct needs a project: switching without one opens the picker (search-ahead +
			// recent chips + browse for a new folder), right under the switch.
			if (!previewProject) pickerOpen = true;
		} else {
			unreadManaged = false;
		}
	}

	function pickProject(p: RegisteredProject) {
		previewProject = p;
		pickerOpen = false;
	}
	/** publicId -> title, so a /work/<id> the conductor writes reads as the item's name. */
	let titles = $state<Record<string, string>>({});
	const titleOf = (id: string) => {
		if (titles[id]) return titles[id];
		// the conductor writes short prefixes; resolve one unambiguously or not at all
		const hits = Object.keys(titles).filter((k) => k.startsWith(id));
		return hits.length === 1 ? titles[hits[0]] : null;
	};

	// The starter rows read as the mock's suggestions — "I want to …" — and prefill the composer
	// with the prompt that was always behind them.
	// The greeting anchors the top of the transcript column the way the reference's "Morning <name>" does.
	const hour = new Date().getHours();
	const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
	const greetingName = '. ';
	const greetingKicker = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });

	const STARTERS = [
		{
			label: 'What is on my plate?',
			row: 'see what is on my plate',
			prompt: 'What is on my plate right now? Summarize the board.'
		},
		{ label: 'File a bug', row: 'file a bug', prompt: 'File a bug: ' },
		{ label: 'Draft a feature', row: 'draft a feature', prompt: 'Help me write up a feature. It is: ' },
		{
			label: 'What failed recently?',
			row: 'see what failed recently',
			prompt: 'Which items failed their last run, and why?'
		}
	];

	/** What a finished tool chip says in one breath: a count or a name, never a payload. */
	function chipSummary(tool: string, detail: string): string | undefined {
		const first = detail.split('\n')[0].trim();
		switch (tool) {
			case 'ledger_summary':
				return first.match(/\d+ item\(s\)/)?.[0] ?? first.slice(0, 60);
			case 'list_items': {
				const n = detail.split('\n').filter((l) => /^[0-9a-f-]{8,}\s{2}/.test(l)).length;
				return n === 0 ? 'none' : `${n} item${n === 1 ? '' : 's'}`;
			}
			case 'get_item':
				return first.replace(/^#\s*/, '').slice(0, 60) || undefined;
			case 'file_work':
				return (
					first
						.replace(/^Filed\s+/, '')
						.replace(/\s*\(\w+\).*$/, '')
						.slice(0, 60) || undefined
				);
			case 'run_item':
				return (
					first
						.replace(/^Started a zeroshot run for\s+/, '')
						.replace(/\s*→.*$/, '')
						.slice(0, 60) || undefined
				);
			default:
				return first.slice(0, 60) || undefined;
		}
	}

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
					const short = chipSummary(event.toolName, event.detail ?? '');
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
			case 'run':
				// The outcome moment (spec §11.5): the settled run lands IN the conversation, with its
				// affordances right there — adjust/rerun, resume, approve/reject, follow-up.
				runCards = [...runCards, event.run];
				break;
		}
	}

	function connect() {
		source?.close();
		connected = false;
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
		let alive = true;
		const loadTitles = async () => {
			try {
				const r = await api.listItems({});
				if (alive) titles = Object.fromEntries(r.items.map((i) => [i.publicId, i.title]));
			} catch {
				/* links fall back to "item <id>" */
			}
		};
		void loadTitles();
		// the @ panel's pickable workspaces: the registered projects, once
		void api
			.projects()
			.then((r) => {
				if (alive) projectRoots = r.projects.map((p) => ({ name: p.name, path: p.path }));
			})
			.catch(() => {
				/* the panel falls back to its empty state */
			});
		const t = setInterval(loadTitles, 15000);
		return () => {
			alive = false;
			clearInterval(t);
			source?.close();
		};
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
			const { message } = await api.sendHomeMessage({ text: value, ...extras });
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

	/** Put words in the composer and set the caret after them — the starters and the toolbar both do it. */
	function prefill(prompt: string) {
		text = prompt;
		taEl?.focus();
		taEl?.setSelectionRange(prompt.length, prompt.length);
	}

	function key(e: KeyboardEvent) {
		// the @ file panel claims arrows/enter/tab/esc while it is open — Enter must attach, not send
		if (paletteEl?.handleKey(e)) return;
		if (e.key === '@') {
			// the panel takes over from the caret: it owns the @query state machine from here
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

	/** Point the conductor at another conversation (or a blank one); the fresh stream replays its history. */
	async function resumeSession(path: string | null) {
		try {
			await api.activateHomeSession({ path: path ?? undefined, fresh: path === null });
			sessionsOpen = false;
			lines = [];
			chips = [];
			draft = '';
			status = null;
			busy = false;
			connect();
		} catch (e) {
			error = e instanceof Error ? e.message : String(e);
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

	// The newest line stays in view; and every clamped status note gets its tab stop.
	$effect(() => {
		void lines.length;
		void draft;
		logEl?.scrollTo({ top: logEl.scrollHeight, behavior: 'instant' as never });
		markClamped();
	});

	// A conductor row's note that does not fit ("bugfix → leo…") unfolds in place on click or Enter —
	// the full words in its title, like every other clamp (gauntlet r4, E3).
	function toggleNote(note: HTMLElement) {
		const open = note.classList.toggle('is-open');
		note.setAttribute('aria-expanded', String(open));
	}

	function logClick(e: MouseEvent) {
		const note = (e.target as HTMLElement).closest<HTMLElement>('.lite-row-note');
		if (note) toggleNote(note);
	}

	function logKeys(e: KeyboardEvent) {
		if (e.key !== 'Enter' && e.key !== ' ') return;
		const note = (e.target as HTMLElement).closest<HTMLElement>('.lite-row-note');
		if (!note) return;
		e.preventDefault();
		toggleNote(note);
	}

	/** Only a note that actually overflows is focusable — a tab stop only where something unfolds. */
	function markClamped() {
		for (const note of logEl?.querySelectorAll<HTMLElement>('.lite-row-note') ?? []) {
			if (note.classList.contains('is-open')) continue;
			if (note.scrollWidth > note.clientWidth + 1) {
				note.tabIndex = 0;
				if (!note.hasAttribute('aria-expanded')) note.setAttribute('aria-expanded', 'false');
			} else {
				note.removeAttribute('tabindex');
				note.removeAttribute('aria-expanded');
			}
		}
	}
</script>

<svelte:head>
	<title>Chief · monster.work</title>
</svelte:head>

<div class="home" class:is-railcol-closed={!railCol.open}>
	<section class="home-main" aria-label="Chief">
		<div class="home-top">
			<!-- the date's one home is the greeting card: the top slot carries only mode context, and
			     yields the slot entirely when the greeting (which owns the date) is on screen -->
			{#if mode === 'direct' || lines.length > 0 || busy}
				<span class="kicker">
					{mode === 'direct' && previewProject ? `direct · ${previewProject.name}` : greetingKicker}
				</span>
			{:else}
				<span></span>
			{/if}
			<div class="switch-anchor">
				<ModeSwitch {mode} {unreadDirect} {unreadManaged} onswitch={switchMode} />
				{#if mode === 'direct' && !previewProject}
					<ProjectPicker open={pickerOpen} onpick={pickProject} onclose={() => (pickerOpen = false)} />
				{/if}
			</div>
		</div>

		{#if mode === 'direct' && previewProject}
			<DirectWorkbench project={previewProject} ctl={directCtl} onbusychange={(b) => (directBusy = b)} />
		{:else if mode === 'direct'}
			<div class="arm-hint muted">
				Direct mode works inside one project. Pick it above — or browse for a new folder — and the session starts.
			</div>
		{:else}
			<!-- svelte-ignore a11y_no_static_element_interactions (delegated: the targets are the notes, each its own focusable control) -->
			<div class="home-log" bind:this={logEl} aria-live="polite" onclick={logClick} onkeydown={logKeys}>
				{#if lines.length === 0 && !busy}
					<div class="home-greeting">
						<div class="kicker">{greetingKicker}</div>
						<h1>{greeting}<em>{greetingName}</em></h1>
						{#if board}
							<p class="muted">
								{board.total === 0
									? 'A clean ledger. Nothing filed yet.'
									: `${board.total} item${board.total === 1 ? '' : 's'} in the ledger · ${board.running + board.review} active · ${board.done} done`}
							</p>
						{/if}
					</div>
					<div class="home-empty">
						<h2 class="home-ask">What is on your mind?</h2>
						<p>
							Describe the work once. The Chief reads your ledger, files work with you, chooses how it is delivered and
							starts zeroshot runs — pi running inside this server, with tools for exactly that and nothing else.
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
					{#if line.role !== 'assistant' || line.content.trim().length > 0}
						<div class="msg m-{line.role}">
							{#if line.role === 'assistant'}
								<!-- the turn's header row: the role label, then the copy affordance at the far end -->
								<div class="msg-head">
									<span class="msg-role">chief</span>
									<button
										class="copy"
										type="button"
										title="Copy"
										aria-label="Copy this reply"
										onclick={() => copy(line)}
									>
										{copiedKey === line.key ? 'copied' : 'copy'}
									</button>
								</div>
								<div class="msg-body lite">
									<!-- eslint-disable-next-line svelte/no-at-html-tags -- markdown-lite: escaped first, then a small safe grammar -->
									{@html renderLite(line.content, base, titleOf)}
								</div>
							{:else}
								<span class="msg-role">you</span>
								<p class="msg-body">{line.content}</p>
							{/if}
						</div>
					{/if}
				{/each}

				{#if chips.length > 0}
					<div class="chips">
						{#each chips as c (c.key)}
							<Badge
								variant="tag"
								class={`tool-chip ${c.phase === 'start' ? 'is-live' : c.phase === 'end' && !c.ok ? 'is-failed' : ''}`}
							>
								<span class="chip-dot" aria-hidden="true"></span>
								<svg
									viewBox="0 0 24 24"
									fill="none"
									stroke="currentColor"
									stroke-width="1.75"
									stroke-linecap="round"
									stroke-linejoin="round"
									aria-hidden="true"
								>
									<path
										d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"
									/>
								</svg>
								<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- hrefFrom() already returns a resolved path -->
								{#if c.href}<a href={c.href}>{c.text}</a>{:else}{c.text}{/if}
								{#if c.short}<span class="chip-short">{c.short}</span>{/if}
							</Badge>
						{/each}
					</div>
				{/if}

				<!-- the outcome cards (spec §11.5): the settled runs land here, in the flow -->
				{#each runCards as r (r.id)}
					<RunOutcomeCard
						run={r}
						onadjust={prefill}
						ongate={() => (runCards = runCards.filter((x) => x.id !== r.id))}
					/>
				{/each}

				{#if busy}
					<div class="msg m-assistant">
						<div class="msg-head">
							<span class="msg-role">
								chief{#if status}<span class="muted"> · {status}</span>{/if}
							</span>
						</div>
						{#if draft}
							<!-- eslint-disable-next-line svelte/no-at-html-tags -- markdown-lite: escaped first, then a small safe grammar -->
							<div class="msg-body lite">{@html renderLite(draft, base, titleOf)}</div>
						{:else}
							<Spinner label="thinking" />
						{/if}
					</div>
				{/if}
			</div>

			{#if blocked}
				<div class="stack" style="margin-bottom:8px">
					<Alert variant="destructive" role="alert">{blocked}</Alert>
					<div class="inline">
						<Button variant="outline" type="button" onclick={connect}>Reconnect</Button>
					</div>
				</div>
			{:else if error}
				<Alert variant="destructive" role="alert" style="margin-bottom:8px">{error}</Alert>
			{/if}

			<form class="composer" onsubmit={send}>
				<FilePalette
					bind:this={paletteEl}
					root={previewProject?.path ?? null}
					roots={projectRoots}
					onpick={pickAttachment}
					onclose={() => taEl?.focus()}
				/>
				<AttachmentChips {attachments} onremove={() => taEl?.focus()} />
				<Textarea
					variant="bare"
					bind:ref={taEl}
					bind:value={text}
					rows={1}
					autoGrow
					maxRows={10}
					placeholder="I want to… — paste screenshots or type @ to attach files"
					aria-label="Message the Chief"
					onkeydown={key}
					onpaste={paste}
				></Textarea>
				<div class="composer-bar">
					<!-- the tools carry their words on a desktop composer: an icon alone is not a label -->
					<button
						class="ui-tool-btn"
						type="button"
						onclick={() => (sessionsOpen = true)}
						title="Sessions — resume a conversation or start a blank one"
						aria-label="Sessions"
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
							<path
								d="M21 12c.552 0 1.005-.449.95-.998a10 10 0 0 0-8.953-8.951c-.55-.055-.998.398-.998.95v8a1 1 0 0 0 1 1z"
							/>
							<path d="M21.21 15.89A10 10 0 1 1 8 2.83" />
						</svg>
						<span class="ui-tool-label">Sessions</span>
					</button>
					<button
						class="ui-tool-btn"
						type="button"
						onclick={() => prefill('Help me sharpen: ')}
						title="Rewrite this note with the conductor before filing"
						aria-label="Rewrite this note with the conductor before filing"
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
							<path
								d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"
							/>
						</svg>
						<span class="ui-tool-label">Sharpen</span>
					</button>
					<button
						class="ui-tool-btn"
						type="button"
						onclick={() => prefill('Run ')}
						title="File it and start the run now"
						aria-label="File it and start the run now"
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
							<path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z" />
						</svg>
						<span class="ui-tool-label">Run</span>
					</button>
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
			<PreviewStrip project={previewProject} />
			<SessionDrawer open={sessionsOpen} onclose={() => (sessionsOpen = false)} onactivate={resumeSession} />
			<p class="home-foot">
				<span>{connected ? 'Connected' : 'Reconnecting…'}</span>
				<span aria-hidden="true">·</span>
				<span>Enter to send, Shift+Enter for a line</span>
				<span aria-hidden="true">·</span>
				<span>the Chief never edits files — work runs in zeroshot clusters</span>
			</p>
		{/if}
	</section>

	<aside class="rail-col" aria-label="Board, runs and shortcuts">
		<div class="rail-col-bar">
			<button
				class="rail-col-toggle"
				type="button"
				onclick={toggleRailCol}
				aria-expanded={railCol.open}
				aria-label={railCol.open ? 'Hide the sidebar' : 'Show the sidebar'}
				data-tip={railCol.open ? 'Hide the sidebar' : 'Show the sidebar'}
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
					{#if railCol.open}<rect width="18" height="18" x="3" y="3" rx="2" /><path d="M15 3v18" /><path
							d="m8 9 3 3-3 3"
						/>{:else}<rect width="18" height="18" x="3" y="3" rx="2" /><path d="M15 3v18" /><path
							d="m10 15-3-3 3-3"
						/>{/if}
				</svg>
			</button>
		</div>
		{#if !railCol.open}
			<button
				class="rail-col-handle"
				type="button"
				onclick={toggleRailCol}
				aria-label="Show the sidebar"
				data-tip="Show the sidebar"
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
					<rect width="18" height="18" x="3" y="3" rx="2" /><path d="M15 3v18" /><path d="m10 15-3-3 3-3" />
				</svg>
			</button>
		{/if}
		<Rail {board}>
			{#snippet before()}
				{#if mode === 'direct' && previewProject}
					<DirectSessionsPanel ctl={directCtl} project={previewProject} />
				{/if}
			{/snippet}
		</Rail>
	</aside>
</div>
