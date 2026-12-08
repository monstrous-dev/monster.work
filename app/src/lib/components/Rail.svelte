<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import Card from '$lib/components/ui/Card.svelte';
	import Accordion from '$lib/components/ui/Accordion.svelte';
	import Badge from '$lib/components/ui/Badge.svelte';
	import { eventTone } from '$lib/components/ui/tones';
	import { api } from '$lib/client/api';
	import { normalizeBoard, railRows } from '$lib/client/board';
	import { EVENT_LABEL, timeAgo } from '$lib/client/format';
	import { processorLine } from '$lib/client/processor-line';
	import { feedHeadline } from '$lib/prose';
	import type { BoardCounts, HarnessInfo, InboxTab, FeedEntry } from '$lib/types';

	// The rail every workspace shares — the conductor home and the inbox: the board as a tabular
	// mini-table, what is running right now, and the shortcuts. Bordered modules under mono kickers,
	// stacked down a 280px column; the last one stretches so the column is filled to the bottom.
	// The home, which owns the whole viewport, also carries what the conductor can do and the keys;
	// `compact` (the inbox, where the list is the point) leaves those out. The RUNS module says one
	// thing: the live zeroshot runs, or that none is — in the processor's own vocabulary
	// (processorLine), the same words the inbox header uses. The counts arrive as a seed (the home's
	// SSR load) and the rail's own poll keeps them honest — every figure through normalizeBoard.

	let {
		board = null,
		active = null,
		compact = false,
		recent = [],
		showBoard = true
	}: {
		board?: BoardCounts | null;
		active?: InboxTab | null;
		compact?: boolean;
		/** The newest feed events — the rail's "Recent activity" module on the inbox. */
		recent?: FeedEntry[];
		/** The board counts table. Off on the inbox, whose own tabs carry the identical numbers —
		    the same facts twice on one screen read as noise (grouping audit 2026-12-06). */
		showBoard?: boolean;
	} = $props();

	let counts = $state<BoardCounts>(normalizeBoard(null));
	let harness = $state<HarnessInfo | null>(null);

	// A new seed (a navigation, a load) is the base until the poll brings a fresher one.
	$effect(() => {
		if (board) counts = normalizeBoard(board);
	});

	onMount(() => {
		let alive = true;
		let boardInFlight = false;
		let harnessInFlight = false;
		const refreshBoard = async () => {
			if (boardInFlight || document.visibilityState === 'hidden') return;
			boardInFlight = true;
			try {
				const c = await api.board({});
				if (alive) counts = normalizeBoard(c);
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
				const h = await api.harness({});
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

	const ROWS = $derived(railRows(counts));
	const line = $derived(processorLine(harness));
</script>

<div class="rail">
	{#if showBoard}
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
				<rect width="7" height="7" x="3" y="3" rx="1" /><rect width="7" height="7" x="14" y="3" rx="1" /><rect width="7" height="7" x="14" y="14" rx="1" /><rect width="7" height="7" x="3" y="14" rx="1" />
			</svg>
		{/snippet}
		<table class="rail-table" aria-label="Board counts">
			<tbody>
				<tr>
					<th scope="row"><a href={resolve('/inbox')}>Unread</a></th>
					<!-- every count on the board is a plain mono number — none wears a filled badge -->
					<td class:is-zero={counts.unread === 0}>{counts.unread}</td>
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
	{/if}

	{#if !compact}
		<Accordion kicker="The Chief">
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
					<path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z" />
				</svg>
			{/snippet}
			<table class="rail-table rail-tools" aria-label="What the Chief can do">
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
		</Accordion>
	{/if}

	<Accordion kicker="Shortcuts">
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
				<path d="M7 7h10v10" /><path d="M7 17 17 7" />
			</svg>
		{/snippet}
		<a class="rail-row" href={resolve('/inbox/new?tab=new')}>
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
	</Accordion>

	<!-- the composer's keys live in their own module on the home (grouping: page shortcuts and
	     keyboard reference are two groups, not one card with a silent gap) -->
	{#if !compact}
	<Accordion kicker="Composer keys">
		{#snippet icon()}
			<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
				<path d="M10 8h.01" /><path d="M12 12h.01" /><path d="M14 8h.01" /><path d="M16 12h.01" /><path d="M18 8h.01" /><path d="M6 8h.01" /><path d="M7 16h10" /><path d="M8 12h.01" /><rect width="20" height="16" x="2" y="4" rx="2" />
			</svg>
		{/snippet}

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
	</Accordion>
	{/if}

	<!-- the live pair sits together at the foot: what is running right now, then what just
	     happened (grouping audit 2026-12-06 — Recent activity stranded alone below the
	     reference cards) -->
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
				<path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2" />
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
		{:else if harness}
			<!-- no zeroshot run is live; while the classifier is out, the same line the inbox header
			     says — never a second word for the same state -->
			<p class="rail-note" class:is-working={line?.state === 'classifying'}>
				<span class="rail-note-line">
					{#if line?.state === 'classifying'}<span class="proc-dot is-working" aria-hidden="true"></span>{/if}
					No zeroshot run live
				</span>
				{#if line?.state === 'classifying'}<span class="muted rail-note-sub" title={line.text}>{line.text}</span>{/if}
			</p>
		{/if}
	</Card>

	<!-- the inbox rail's fill: the newest milestones, whatever tab is open — the chip says the
	     kind, the link text is the item's title (never the kind twice: "✓ passed · passed") -->
	{#if !compact || recent.length > 0}
		<Card kicker="Recent activity" compact>
			{#snippet icon()}
				<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
					<path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2" />
				</svg>
			{/snippet}
			{#if recent.length === 0}
				<p class="rail-empty">Milestones land here as runs pass, fail or reach a gate.</p>
			{:else}
				<ul class="rail-recent">
					{#each recent as ev (ev.id)}
						<li>
							<!-- the whole row is the link; a truncated title unfolds in place on hover or focus, and the
							     title attribute carries the milestone's words (closure) -->
							<a href={resolve(`/work/${ev.publicId}`)} class="rail-recent-row" title="{ev.title} — {feedHeadline(ev.kind, ev.text)}">
								<Badge variant="tag" tone={eventTone(ev.kind)}>{EVENT_LABEL[ev.kind] ?? ev.kind}</Badge>
								<span class="rail-recent-text">{ev.title}</span>
								<span class="ui-num">{timeAgo(ev.createdAt)}</span>
							</a>
						</li>
					{/each}
				</ul>
			{/if}
		</Card>
	{/if}
</div>
