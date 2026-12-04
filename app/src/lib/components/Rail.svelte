<script lang="ts">
	import { cleanProse } from '$lib/prose';
	import Badge from '$lib/components/ui/Badge.svelte';
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import Card from '$lib/components/ui/Card.svelte';
	import Mark from '$lib/components/ui/Mark.svelte';
	import { api } from '$lib/client/api';
	import { EVENT_LABEL, timeAgo } from '$lib/client/format';
	import type { BoardCounts, HarnessInfo, InboxTab, FeedEntry } from '$lib/types';
	import { eventTone, type Tone } from '$lib/components/ui/tones';

	// The rail every workspace shares — the conductor home and the inbox: the board as a tabular
	// mini-table, what is running right now, and the shortcuts. Bordered modules under mono kickers,
	// stacked down a 280px column; the last one stretches so the column is filled to the bottom.
	// The home, which owns the whole viewport, also carries the processor as its own module, what the
	// conductor can do, and the keys; `compact` (the inbox, where the list is the point) leaves those
	// out and folds the processor's state into the runs module. The counts arrive as a seed (the
	// home's SSR load) and the rail's own poll keeps them honest.

	let {
		board = null,
		active = null,
		compact = false,
		recent = []
	}: {
		board?: BoardCounts | null;
		active?: InboxTab | null;
		compact?: boolean;
		/** The newest feed events — the rail's "Recent activity" module on the inbox. */
		recent?: FeedEntry[];
	} = $props();

	const ZERO: BoardCounts = {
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
	};

	let counts = $state<BoardCounts>({ ...ZERO });
	let harness = $state<HarnessInfo | null>(null);

	// A new seed (a navigation, a load) is the base until the poll brings a fresher one.
	$effect(() => {
		if (board) counts = board;
	});

	onMount(() => {
		let alive = true;
		let boardInFlight = false;
		let harnessInFlight = false;
		const refreshBoard = async () => {
			if (boardInFlight || document.visibilityState === 'hidden') return;
			boardInFlight = true;
			try {
				const c = await api.board({ pair: false });
				if (alive) counts = c;
			} catch {
				/* shown by the page that owns the data */
			} finally {
				boardInFlight = false;
			}
		};
		const refreshHarness = async () => {
			if (harnessInFlight || document.visibilityState === 'hidden') return;
			harnessInFlight = true;
			try {
				const h = await api.harness({ pair: false });
				if (alive) harness = h;
			} catch {
				/* the rail simply says nothing about runs until the server answers */
			} finally {
				harnessInFlight = false;
			}
		};
		void refreshBoard();
		void refreshHarness();
		const b = setInterval(refreshBoard, 3000);
		const h = setInterval(refreshHarness, 5000);
		const onVisible = () => {
			void refreshBoard();
			void refreshHarness();
		};
		document.addEventListener('visibilitychange', onVisible);
		return () => {
			alive = false;
			clearInterval(b);
			clearInterval(h);
			document.removeEventListener('visibilitychange', onVisible);
		};
	});

	const ROWS = $derived([
		{ tab: 'open' as InboxTab, label: 'Open', value: counts.captured + counts.classifying + counts.queued },
		{ tab: 'in-progress' as InboxTab, label: 'Running', value: counts.running },
		{ tab: 'in-review' as InboxTab, label: 'In review', value: counts.review },
		{ tab: 'errors' as InboxTab, label: 'Errors', value: counts.failed },
		{ tab: 'done' as InboxTab, label: 'Done', value: counts.done },
		{ tab: 'closed' as InboxTab, label: 'Closed', value: counts.dropped }
	]);

	// How the processor reads: solid ink while it works, amber-dotted when it is off, plain when idle.
	const working = $derived(harness?.processor.active ?? false);
	const processorTone = $derived<Tone | null>(
		!harness ? 'neutral' : working ? null : harness.processor.started ? 'neutral' : 'warn'
	);
	const processorLabel = $derived(
		!harness ? 'processor' : working ? 'working' : harness.processor.started ? 'idle' : 'off'
	);
	const processorDetail = $derived(
		!harness
			? 'Reading the harness…'
			: working
				? (harness.processor.currentTitle ?? 'a zeroshot run')
				: harness.processor.started
					? harness.processor.queueDepth > 0
						? `${harness.processor.queueDepth} waiting`
						: 'armed'
					: 'nothing starts on its own'
	);
</script>

<div class="rail">
	<Card kicker="Board" compact>
		{#snippet icon()}
			<svg
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="1.75"
				stroke-linecap="round"
				stroke-linejoin="round"
				aria-hidden="true"
			>
				<rect x="3" y="3" width="7" height="7" />
				<rect x="14" y="3" width="7" height="7" />
				<rect x="3" y="14" width="7" height="7" />
				<rect x="14" y="14" width="7" height="7" />
			</svg>
		{/snippet}
		<table class="rail-table" aria-label="Board counts">
			<tbody>
				<tr>
					<th scope="row"><a href={resolve('/inbox')}>Unread</a></th>
					<td>
						{#if counts.unread > 0}
							<span class="chip" title="{counts.unread} unread">{counts.unread}</span>
						{:else}
							<span class="is-zero">0</span>
						{/if}
					</td>
				</tr>
				{#each ROWS as r (r.tab)}
					<tr class:is-active={active === r.tab}>
						<th scope="row"><a href={resolve(`/inbox?tab=${r.tab}`)}>{r.label}</a></th>
						<td class:is-zero={r.value === 0}>{r.value}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</Card>

	<Card kicker="Runs" compact>
		{#snippet icon()}
			<svg
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="1.75"
				stroke-linecap="round"
				stroke-linejoin="round"
				aria-hidden="true"
			>
				<path d="M3 12h4l3-8 4 16 3-8h4" />
			</svg>
		{/snippet}
		{#if harness && harness.liveRuns.length > 0}
			<ul class="rail-list">
				{#each harness.liveRuns as run (run.id)}
					<li>
						<a href={resolve(`/work/${run.publicId}`)}>{run.title}</a>
						<span class="ui-num"># {run.id} · since {timeAgo(run.startedAt)}</span>
					</li>
				{/each}
			</ul>
		{:else}
			<p class="rail-note">{harness ? 'No zeroshot run is live.' : ''}</p>
		{/if}
		<p class="proc-line rail-proc">
			<span class="proc-state" class:is-working={working}>
				<Mark tone={processorTone} />
				{processorLabel}
			</span>
			<span class="rail-clip">{processorDetail}</span>
		</p>
		{#if !compact && harness}
			<p class="rail-note">
				<span class="ui-num">{harness.processor.ticks} tick{harness.processor.ticks === 1 ? '' : 's'}</span>
				{#if harness.processor.lastTickAt}
					· last {timeAgo(harness.processor.lastTickAt)}
				{/if}
				{#if harness.processorDisabled}
					· switched off by <span class="mono">MONSTER_NO_PROCESSOR</span>
				{/if}
			</p>
		{/if}
	</Card>

	{#if !compact}
		<Card kicker="The conductor" compact class="rail-conductor">
			{#snippet icon()}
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
						d="M12 3.5 13.8 9.2a2 2 0 0 0 1.3 1.3l5.4 1.5-5.4 1.5a2 2 0 0 0-1.3 1.3L12 21.5l-1.8-6.7a2 2 0 0 0-1.3-1.3L3.5 12l5.4-1.5a2 2 0 0 0 1.3-1.3z"
					/>
				</svg>
			{/snippet}
			<table class="rail-table rail-tools" aria-label="What the conductor can do">
				<tbody>
					<tr>
						<th scope="row">reads the ledger</th>
						<td>board counts</td>
					</tr>
					<tr>
						<th scope="row">reads an item</th>
						<td>spec · runs · receipt</td>
					</tr>
					<tr>
						<th scope="row">files work</th>
						<td>into the inbox</td>
					</tr>
					<tr>
						<th scope="row">starts a run</th>
						<td>zeroshot cluster</td>
					</tr>
					<tr>
						<th scope="row">edits files</th>
						<td>never</td>
					</tr>
				</tbody>
			</table>
		</Card>
	{/if}

	<Card kicker="Shortcuts" compact>
		{#snippet icon()}
			<svg
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="1.75"
				stroke-linecap="round"
				stroke-linejoin="round"
				aria-hidden="true"
			>
				<path d="M7 17 17 7M8 7h9v9" />
			</svg>
		{/snippet}
		<a class="rail-row" href={resolve('/inbox/new')}>
			New item
			<span class="muted" aria-hidden="true">↗</span>
		</a>
		<a class="rail-row" href={resolve('/inbox?tab=feed')}>
			Feed — what happened
			<span class="muted" aria-hidden="true">↗</span>
		</a>
		<a class="rail-row" href={resolve('/settings')}>
			Settings &amp; system check
			<span class="muted" aria-hidden="true">↗</span>
		</a>
		{#if !compact}
			<table class="rail-table rail-keys" aria-label="Keyboard shortcuts">
				<tbody>
					<tr>
						<th scope="row">Send</th>
						<td>Enter</td>
					</tr>
					<tr>
						<th scope="row">New line</th>
						<td>Shift + Enter</td>
					</tr>
					<tr>
						<th scope="row">Walk the inbox</th>
						<td>↑ ↓</td>
					</tr>
				</tbody>
			</table>
		{/if}
	</Card>

	<!-- the inbox rail's fill: the newest milestones, whatever tab is open -->
	{#if !compact || recent.length > 0}
		<Card kicker="Recent activity" compact>
			{#snippet icon()}
				<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
					<path d="M3 12h4l3-8 4 16 3-8h4" />
				</svg>
			{/snippet}
			{#if recent.length === 0}
				<p class="rail-empty">Milestones land here as runs pass, fail or reach a gate.</p>
			{:else}
				<ul class="rail-recent">
					{#each recent as ev (ev.id)}
						<li>
							<a href={resolve(`/work/${ev.publicId}`)} class="rail-recent-row">
								<Badge variant="tag" tone={eventTone(ev.kind)}>{EVENT_LABEL[ev.kind] ?? ev.kind}</Badge>
								<span class="rail-recent-text">{cleanProse(ev.text) ?? (ev.kind === 'failed' ? 'the run failed — open the item for the receipt' : EVENT_LABEL[ev.kind] ?? ev.kind)}</span>
								<span class="ui-num">{timeAgo(ev.createdAt)}</span>
							</a>
						</li>
					{/each}
				</ul>
			{/if}
		</Card>
	{/if}
</div>
