<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { resolve } from '$app/paths';
	import { railCol, toggleRailCol } from '$lib/client/railcol.svelte';
	import { api } from '$lib/client/api';
	import { normalizeBoard } from '$lib/client/board';
	import Alert from '$lib/components/ui/Alert.svelte';
	import Badge from '$lib/components/ui/Badge.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Mark from '$lib/components/ui/Mark.svelte';
	import Rail from '$lib/components/Rail.svelte';
	import { DELIVERY_LABEL, errorLine, profileLabel, statusLabel, timeAgo, urgentLine } from '$lib/client/format';
	import { statusBadge } from '$lib/components/ui/tones';
	import { recapSentence } from '$lib/prose';
	import { recency } from '$lib/tabs';
	import type { BoardCounts, BoardItem } from '$lib/types';

	// The work board (the homepage): every ticket that is not closed, grouped by what it asks of
	// you — Needs you, In flight, Filed, and a quiet Recently done strip. One scroll answers the
	// three questions the day is made of: what needs me, what is the machine doing, what is next.
	// The rows are the Inbox's own board rows (readBoard), so the board can never disagree with
	// the Inbox's tabs; the 3 s poll keeps both honest while the tab is visible.

	let { data }: { data: { board: BoardCounts | null; items: BoardItem[] | null } } = $props();

	// Writable derived: the load's data is the base, a poll overrides it, the next navigation resets
	// it (the Inbox's pattern). Null (never a fake zero) while the first load is out or when it
	// failed — "the board is clear" is only ever said after a load that answered.
	let items = $derived(data.items);
	let board = $derived(data.board ? normalizeBoard(data.board) : null);
	let error = $state<string | null>(null);

	/** Everything the board shows: not closed. Dropped items are the archive (Inbox → Closed). */
	const live = $derived((items ?? []).filter((i) => i.status !== 'dropped'));

	/** Blocker names for the why-lines: publicId → title over the whole live board. */
	const titles = $derived(new Map(live.map((i) => [i.publicId, i.title])));

	// ——— The four groups. First match wins, so every ticket appears exactly once. ———

	/** Needs you: a gate, a pick, a blocker, a stall — or a run that went wrong. */
	const needsYou = $derived(
		live.filter(
			(i) => i.urgent.length > 0 || i.errors.length > 0 || i.status === 'failed' || i.phase === 'awaiting-approval'
		)
	);
	/** In flight: the run that is live, and the queue's next picks. */
	const flying = $derived(live.filter((i) => i.phase === 'running' || i.status === 'running' || i.status === 'queued'));
	/** Filed: fresh intake the classifier takes from here. */
	const filed = $derived(live.filter((i) => i.status === 'captured' || i.status === 'classifying'));
	/** Recently done: finished work, latest first. */
	const doneItems = $derived(live.filter((i) => i.status === 'done').sort((a, b) => recency(b) - recency(a)));

	/** Unread first inside a group, then the freshest — what moved last is what you read first. */
	const byAttention = (a: BoardItem, b: BoardItem) =>
		Number(b.unread) - Number(a.unread) || Date.parse(b.updatedAt) - Date.parse(a.updatedAt);

	const groups = $derived([
		{
			key: 'needs-you',
			label: 'Needs you',
			hint: 'a gate, a pick, a blocker — or a run that went wrong',
			tone: 'warn' as const,
			more: 'urgent' as const,
			items: [...needsYou].sort(byAttention)
		},
		{
			key: 'in-flight',
			label: 'In flight',
			hint: 'the live run, then the queue’s next picks',
			tone: needsYou.length === 0 && flying.some((i) => i.phase === 'running') ? ('active' as const) : null,
			more: 'in-progress' as const,
			items: [...flying].sort(byAttention)
		},
		{
			key: 'filed',
			label: 'Filed',
			hint: 'fresh intake — the classifier takes it from here',
			tone: null,
			more: 'open' as const,
			items: [...filed].sort(byAttention)
		}
	]);

	/** The board orients, it does not list: a group shows its head cards and hands the tail to
	 *  the Inbox's matching tab, where the full list lives. */
	const GROUP_CAP = 6;

	/** The page's one focus line: the day in a breath, honest in every state. */
	const focus = $derived.by(() => {
		if (items === null) return null;
		const n = needsYou.length;
		if (n > 0) return n === 1 ? '1 item needs you' : `${n} items need you`;
		const running = flying.filter((i) => i.phase === 'running').length;
		if (running > 0) return `Running ${running} — nothing needs you`;
		if (live.length === 0) return 'The board is clear';
		return 'Quiet — nothing needs you';
	});

	/** Why the card needs the person: the urgent reason first, the run's failure second. */
	function whyOf(item: BoardItem): { text: string; isError: boolean } | null {
		const urgent = urgentLine(item, titles);
		const problem = errorLine(item);
		if (urgent) return { text: urgent, isError: false };
		if (problem) return { text: problem, isError: true };
		return null;
	}

	const projectOf = (item: BoardItem) => (item.targetProject ? item.targetProject.split(/[\\/]/).pop() || null : null);

	// Arrow keys walk the cards; each card is a link, so Enter opens the one that has focus.
	let boardEl = $state<HTMLElement | null>(null);
	function listKeys(e: KeyboardEvent) {
		if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
		const links = [...(boardEl?.querySelectorAll<HTMLElement>('a.work-card') ?? [])];
		if (links.length === 0) return;
		const at = links.indexOf(document.activeElement as HTMLElement);
		const next =
			e.key === 'Home'
				? 0
				: e.key === 'End'
					? links.length - 1
					: e.key === 'ArrowDown'
						? Math.min(at + 1, links.length - 1)
						: Math.max(at - 1, 0);
		e.preventDefault();
		links[next].focus();
	}

	onMount(() => {
		let alive = true;
		let busy = false;
		const refresh = async () => {
			if (busy || document.visibilityState === 'hidden') return;
			busy = true;
			// Preserve the selection: the card that had focus gets it back once the new board rendered.
			const focused = document.activeElement?.closest<HTMLElement>('[data-id]')?.dataset.id ?? null;
			try {
				const [ledger, counts] = await Promise.all([api.listItems({}), api.board({}).catch(() => null)]);
				if (!alive) return;
				items = ledger.items;
				if (counts) board = normalizeBoard(counts);
				error = null;
				if (focused) {
					await tick();
					boardEl?.querySelector<HTMLElement>(`[data-id="${CSS.escape(focused)}"]`)?.focus({ preventScroll: true });
				}
			} catch (e) {
				if (alive) error = e instanceof Error ? e.message : String(e);
			} finally {
				busy = false;
			}
		};
		void refresh();
		const t = setInterval(refresh, 3000);
		document.addEventListener('visibilitychange', refresh);
		return () => {
			alive = false;
			clearInterval(t);
			document.removeEventListener('visibilitychange', refresh);
		};
	});
	/** The done rows one-line recap: the recap first real sentence, never raw markdown. */
	const recapOf = (recap: string | null): string | null => recapSentence(recap);
</script>

<svelte:head>
	<title>Work · monster.work</title>
</svelte:head>

<div class="page">
	{#if error}
		<Alert variant="destructive" role="alert">Lost the local server: {error}</Alert>
	{/if}

	<!-- the workspace is the whole canvas: the head lives in its first row so the rail column
	     spans from the app's top edge down — the sidebar reads full height on every viewport -->
	<div class="workspace" class:is-railcol-closed={!railCol.open}>
		<!-- the head says the day in one breath: the focus line, then the two ways into work -->
		<header class="page-head">
			<span class="kicker">Work</span>
			<h1 class="page-title">Board</h1>
			<div class="page-sub">
				{#if focus}<span>{focus}</span><span aria-hidden="true">·</span>{/if}
				<a href={resolve('/inbox/new?tab=new')}>File a new item</a>
				<span aria-hidden="true">·</span>
				<a href={resolve('/chief')}>Ask the Chief</a>
			</div>
		</header>

		<!-- the region carries the arrow-key walk only; the targets are the cards, each its own link -->
		<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
		<div class="board-col" role="region" aria-label="Work board" tabindex="-1" bind:this={boardEl} onkeydown={listKeys}>
			{#if items !== null && live.length === 0}
				<div class="board-empty">
					<h2>The board is clear.</h2>
					<p class="muted">
						File the next work item — it lands here, classifies on its own, and the queue starts its run.
					</p>
					<div class="board-empty-actions">
						<a href={resolve('/inbox/new?tab=new')}><Button type="button">File a new item</Button></a>
						<a href={resolve('/chief')}>or ask the Chief</a>
					</div>
				</div>
			{:else}
				<div class="board-grid">
					{#each groups as g (g.key)}
						<section class="board-group" aria-label={g.label}>
							<header class="board-group-head">
								{#if g.tone}<Mark tone={g.tone} />{/if}
								<span class="board-group-label">{g.label}</span>
								<span class="board-group-hint muted" title={g.hint}>{g.hint}</span>
								<span class="board-group-count mono ui-num">{g.items.length}</span>
							</header>
							{#if g.items.length === 0}
								<p class="board-group-empty muted">nothing</p>
							{:else}
								<div class="board-cards">
									{#each g.items.slice(0, GROUP_CAP) as item (item.publicId)}
										{@const badge = statusBadge(item.status)}
										{@const why = whyOf(item)}
										{@const project = projectOf(item)}
										<a
											class="work-card"
											class:unread={item.unread}
											class:is-running={item.phase === 'running'}
											href={resolve(`/work/${item.publicId}`)}
											data-id={item.publicId}
											title={why ? `${item.title} — ${why.text}` : item.title}
										>
											<span class="card-top">
												<Badge variant={badge.variant} tone={badge.tone}>{statusLabel(item.status)}</Badge>
												{#if item.phase === 'running'}<span class="proc-dot is-working" aria-hidden="true"></span>{/if}
												<span class="card-end">
													{#if item.unread}<span class="unread-dot ui-tip" data-tip="unread" aria-label="unread"
														></span>{/if}
													<span class="mono ui-num">{timeAgo(item.updatedAt)}</span>
												</span>
											</span>
											<span class="card-title">{item.title}</span>
											{#if why}<span class="card-why" class:is-error={why.isError}>↳ {why.text}</span>{/if}
											<span class="card-meta mono">
												{#if project}<span title={item.targetProject ?? ''}>{project}</span><span aria-hidden="true">
														·
													</span>{/if}
												<span>{profileLabel(item.profile)}</span>
												{#if item.deliveryLevel !== 'leave-local'}
													<span aria-hidden="true">·</span>
													<span>{DELIVERY_LABEL[item.deliveryLevel]}</span>
												{/if}
											</span>
										</a>
									{/each}
									{#if g.items.length > GROUP_CAP}
										<a class="board-more" href={resolve(`/inbox?tab=${g.more}`)}>
											{g.items.length - GROUP_CAP} more on the Inbox
										</a>
									{/if}
								</div>
							{/if}
						</section>
					{/each}
				</div>

				{#if doneItems.length > 0}
					<section class="board-done" aria-label="Recently done">
						<header class="board-group-head">
							<Mark tone="ok" />
							<span class="board-group-label">Recently done</span>
							<span class="board-group-hint muted">receipts and recaps on the item page</span>
							<span class="board-group-count mono ui-num">{doneItems.length}</span>
							{#if doneItems.length > 8}
								<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- resolve() gives the route -->
								<a class="board-done-more" href={resolve('/inbox?tab=done')}>all done</a>
							{/if}
						</header>
						<div class="board-done-rows">
							{#each doneItems.slice(0, 8) as item (item.publicId)}
								<a
									class="board-done-row"
									class:unread={item.unread}
									href={resolve(`/work/${item.publicId}`)}
									data-id={item.publicId}
									title={item.title}
								>
									{#if item.unread}<span class="unread-dot ui-tip" data-tip="unread" aria-label="unread"></span>{/if}
									<span class="row-title">{item.title}</span>
									{#if recapOf(item.recap)}<span class="board-done-recap muted">{recapOf(item.recap)}</span>{/if}
									<span class="mono ui-num">{timeAgo(item.latestRun?.finishedAt ?? item.updatedAt)}</span>
								</a>
							{/each}
						</div>
					</section>
				{/if}
			{/if}
		</div>

		<aside class="rail-col" aria-label="Board counts, runs and shortcuts">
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
			<Rail {board} />
		</aside>
	</div>
</div>
