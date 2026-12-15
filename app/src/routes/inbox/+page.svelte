<script lang="ts">
	import { goto } from '$app/navigation';
	import { railCol, toggleRailCol } from '$lib/client/railcol.svelte';
	import { resolve } from '$app/paths';
	import { onMount, tick } from 'svelte';
	import Alert from '$lib/components/ui/Alert.svelte';
	import Badge from '$lib/components/ui/Badge.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Select from '$lib/components/ui/Select.svelte';
	import Tabs from '$lib/components/ui/Tabs.svelte';
	import { eventTone, statusBadge } from '$lib/components/ui/tones';
	import Mark from '$lib/components/ui/Mark.svelte';
	import Rail from '$lib/components/Rail.svelte';
	import SystemCheck from '$lib/components/SystemCheck.svelte';
	import { api } from '$lib/client/api';
	import { isWorkingOn, processorLine } from '$lib/client/processor-line';
	import { feedHeadline } from '$lib/prose';
	import {
		DELIVERY_LABEL,
		EVENT_LABEL,
		errorLine,
		profileLabel,
		statusLabel,
		timeAgo,
		urgentLine
	} from '$lib/client/format';
	import { inboxQuery, withProject, withTab } from '$lib/client/inbox-url';
	import type { InboxUrlState } from '$lib/client/inbox-url';
	import { settingsQuery } from '$lib/client/settings-url';
	import { TAB_LABEL } from '$lib/tabs';
	import { INBOX_TABS, type InboxResponse, type InboxTab, type FeedEntry } from '$lib/types';

	// The mailbox (ADR-0010): eight tabs, a project scope, a processor strip, and rows that are
	// either items or — on the feed — the milestones themselves. The tab and the project live in
	// the URL, so a view is a link; the page's 3 s poll keeps it honest while the tab is visible.
	// The page is a workspace: the list fills the height the viewport has left, the rail sits beside it.

	let { data }: { data: InboxResponse } = $props();

	// Writable derived: the load's data is the base, a poll overrides it, the next navigation resets it.
	let inbox = $derived(data);
	/** The rail's recent-activity module: the newest feed events, refreshed with the tab poll. */
	let recent = $state<FeedEntry[]>([]);
	let error = $state<string | null>(null);
	let listEl = $state<HTMLElement | null>(null);

	const tab = $derived(inbox.tab);
	const rows = $derived(inbox.tab === 'feed' ? [] : inbox.items);
	/** True when the current tab's list has nothing to show — the processor line then folds into
	    the empty state instead of a second card below it (grouping audit 2026-12-06: one quiet
	    state, one card). */
	const listEmpty = $derived(inbox.tab === 'feed' ? inbox.events.length === 0 : rows.length === 0);
	const titles = $derived(new Map(rows.map((i) => [i.publicId, i.title])));

	// One entry per tab for the tab bar: its label, its count, its unread dot.
	const tabs = $derived(
		INBOX_TABS.map((t) => ({
			value: t,
			label: TAB_LABEL[t],
			count: inbox.counts.tabs[t].total,
			unread: inbox.counts.tabs[t].unread
		}))
	);

	// The page title is the page's name; the active tab already names the state (S3a). The subtitle
	// belongs to the selected tab and is derived from that tab's own counts — never from a
	// mailbox-wide number that could contradict the tab bar beside it. It says the count and the
	// way out ("File a new item") and nothing else: the usage sentence sits in the count's title.
	const EMPTY_HEAD: Record<InboxTab, string> = {
		urgent: 'Nothing needs you right now.',
		errors: 'No failed or refused runs.',
		feed: 'Only milestones land here.',
		open: 'Nothing open.',
		'in-progress': 'No run is live.',
		'in-review': 'Nothing is waiting for your yes.',
		done: 'Nothing has finished yet.',
		closed: 'Nothing closed yet.'
	};
	const count = $derived(inbox.counts.tabs[tab]);
	const noun = $derived(tab === 'feed' ? 'milestone' : 'item');
	const headline = $derived(
		count.unread > 0
			? `${count.unread} unread`
			: count.total > 0
				? `${count.total} ${count.total === 1 ? noun : `${noun}s`}, all read`
				: EMPTY_HEAD[tab]
	);
	/** How the unread count works — said once, in the count's title, out of the scan path (S3d). */
	const unreadTitle = $derived(
		`Reading an item marks it read; a new milestone makes it unread again. ${count.total} ${count.total === 1 ? noun : `${noun}s`} on this tab.`
	);

	// The page's one status line (S3b, P5; gauntlet r4, B): WHAT the machine is doing, in the one
	// vocabulary processorLine gives the header and the RUNS card both — "Classifying 1 · 3 waiting",
	// "Running 1 · …", "Queue clear" — then the system check's verdict and the way out. Under 90
	// characters in every state, never truncated; the working item's title lives on its ROW (with the
	// same working dot), not here. "since" lives on Settings.
	const proc = $derived(inbox.processor);
	const line = $derived(processorLine({ processor: proc, liveRuns: [] }, rows));

	function go(state: InboxUrlState) {
		// resolve() gives the base; the route types do not model a query string, so it is appended here.
		// eslint-disable-next-line svelte/no-navigation-without-resolve
		void goto(`${resolve('/inbox')}${inboxQuery(state)}`, { keepFocus: true, noScroll: true });
	}

	// Arrow keys walk the rows; each row is a link, so Enter opens the one that has focus.
	function listKeys(e: KeyboardEvent) {
		if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
		const links = [...(listEl?.querySelectorAll<HTMLElement>('a.row') ?? [])];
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
		let inFlight = false;
		const refresh = async () => {
			if (inFlight || document.visibilityState === 'hidden') return;
			inFlight = true;
			// Preserve the selection: the row that had focus gets it back once the new board has rendered.
			const focused = document.activeElement?.closest<HTMLElement>('[data-id]')?.dataset.id ?? null;
			try {
				const [r, feed] = await Promise.all([
					api.inbox({ tab, project: inbox.project }, {}),
					// the rail's "Recent activity": the newest milestones, whatever tab is open
					api.inbox({ tab: 'feed', project: inbox.project }, {}).catch(() => null)
				]);
				if (!alive) return;
				inbox = r;
				recent = feed && feed.tab === 'feed' ? feed.events.slice(0, 5) : recent;
				error = null;
				if (focused) {
					await tick();
					listEl?.querySelector<HTMLElement>(`[data-id="${CSS.escape(focused)}"]`)?.focus({ preventScroll: true });
				}
			} catch (e) {
				if (alive) error = e instanceof Error ? e.message : String(e);
			} finally {
				inFlight = false;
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
</script>

<svelte:head>
	<title>{TAB_LABEL[tab]} · Inbox · monster.work</title>
</svelte:head>

<div class="page">
	{#if error}
		<Alert variant="destructive" role="alert">Lost the local server: {error}</Alert>
	{/if}

	<!-- the workspace is the whole canvas: head and tabs live in its first rows so the rail
	     column spans from the app's top edge down — the sidebar reads full height everywhere -->
	<div class="workspace" class:is-railcol-closed={!railCol.open}>
		<!-- three short bands, 12px apart: eyebrow → "Inbox" (the tab names the state) → the count and
		     the way out (S3) -->
		<header class="page-head">
			<span class="kicker">Mailbox</span>
			<h1 class="page-title">Inbox</h1>
			<div class="page-sub">
				<span title={count.unread > 0 ? unreadTitle : undefined}>{headline}</span>
				{#if tab === 'urgent' && count.total === 0 && inbox.counts.tabs.open.total > 0}
					<!-- calm mailbox kept: nothing needs you, but your filed work is one click away -->
					<span aria-hidden="true">·</span>
					<a href={resolve('/inbox?tab=open')}>Open the board — {inbox.counts.tabs.open.total}</a>
				{/if}
				<span aria-hidden="true">·</span>
				<a href={resolve('/inbox/new')}>File a new item</a>
			</div>
		</header>

		<!-- the list's own bar: the tabs on the left, the project scope on the right -->
		<div class="list-bar">
			<Tabs
				class="inbox-tabs"
				label="Inbox tabs"
				controls="inbox-panel"
				value={tab}
				items={tabs}
				onselect={(next) => go(withTab({ project: inbox.project }, next))}
			/>

			<div class="scope">
				<span class="kicker">Project</span>
				<Select
					aria-label="Project scope"
					value={inbox.project ?? ''}
					onchange={(e) => go(withProject({ tab }, (e.currentTarget as HTMLSelectElement).value || null))}
				>
					<option value="">All projects</option>
					{#each inbox.projects as p (p.project)}
						<option value={p.project}>{p.project} ({p.items})</option>
					{/each}
					{#if inbox.project && !inbox.projects.some((p) => p.project === inbox.project)}
						<option value={inbox.project}>{inbox.project} (0)</option>
					{/if}
				</Select>
				{#if inbox.project}
					<Button variant="outline" size="sm" type="button" onclick={() => go(withProject({ tab }, null))}>
						Clear
					</Button>
				{/if}
			</div>
		</div>

		<!-- the list column: the table card, then the processor module 12px under it. The card ends
		     where its rows end (S5); nothing inside it is pinned to a floor -->
		<div class="list-col">
			<div
				id="inbox-panel"
				class="mail"
				class:is-feed={inbox.tab === 'feed'}
				role="tabpanel"
				tabindex="-1"
				aria-labelledby="tab-{tab}"
				bind:this={listEl}
				onkeydown={listKeys}
			>
				<!-- the table header: the column label, and the page's one status line — the processor's
				     state word once, the system check's verdict once, unboxed, where the eye already is -->
				<div class="mail-head">
					<span class="mail-head-label">{inbox.tab === 'feed' ? 'Milestone' : 'Title'}</span>
					<div class="mail-head-status" role="status" aria-live="polite">
						<span class="proc-word" title={line?.title ?? undefined}>
							{#if line?.state === 'off'}<Mark tone="attention" />{:else if line?.verb}<span
									class="proc-dot is-working"
									aria-hidden="true"
								></span>{/if}
							{line?.head ?? ''}
						</span>
						{#if proc.lastError}
							<span class="proc-error" title={proc.lastError}>{proc.lastError}</span>
							<span aria-hidden="true">·</span>
						{/if}
						<span aria-hidden="true">·</span>
						<SystemCheck variant="line" />
						<span aria-hidden="true">·</span>
						<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- resolve() gives the route; its query string is appended here -->
						<a href={`${resolve('/settings')}${settingsQuery('checks')}`}>Details</a>
					</div>
				</div>
				{#if inbox.tab === 'feed'}
					{#if inbox.events.length === 0}
						<div class="empty">
							A run that passes, fails or reaches a gate lands here — and the notes you write.
							<a href={resolve('/inbox?tab=open')}>See what is open</a>.
						</div>
					{:else}
						{#each inbox.events as ev (ev.id)}
							{@const tone = eventTone(ev.kind)}
							{@const text = feedHeadline(ev.kind, ev.text)}
							<a
								class="row feed-row"
								class:unread={ev.unread}
								href={resolve(`/work/${ev.publicId}`)}
								data-id={ev.publicId}
								title={text}
							>
								<Badge variant="tag" {tone}>{EVENT_LABEL[ev.kind] ?? ev.kind}</Badge>
								<span class="feed-main">
									<span class="feed-text">{text}</span>
									<span class="row-meta">
										<span class="mono">{ev.title}</span>
										{#if ev.targetProject}<span aria-hidden="true">·</span><span class="mono">
												{ev.targetProject}
											</span>{/if}
										<span aria-hidden="true">·</span>
										<span class="mono ui-num">{timeAgo(ev.createdAt)}</span>
									</span>
								</span>
								{#if ev.unread}<span class="unread-dot ui-tip" data-tip="unread" aria-label="unread"></span>{/if}
							</a>
						{/each}
					{/if}
				{:else if rows.length === 0}
					<div class="empty">
						{#if tab === 'urgent'}
							New milestones and anything that needs you land in this view.
							<span class="empty-proc muted">
								last tick {inbox.processor.lastTickAt ? timeAgo(inbox.processor.lastTickAt) : '—'} ·
								{#if !inbox.processor.started}
									Switch the processor on in Settings; then new items classify and run on their own.
								{:else}
									New items classify on their own; the queue starts one run at a time, newest first.
								{/if}
							</span>
						{:else if tab === 'errors'}
							A run that fails or is refused shows up here with its reason.
						{:else if tab === 'open'}
							Nothing has been filed yet — <a href={resolve('/inbox/new')}>file the next work item</a>.
						{:else if tab === 'in-progress'}
							Start a run from an item’s page, or let the processor pick the queue up.
						{:else if tab === 'in-review'}
							Approve or reject from an item’s page once a run pauses.
						{:else if tab === 'done'}
							A finished item lands here with its receipt and recap.
						{:else}
							A closed item stays readable here, never run.
						{/if}
					</div>
				{:else}
					{#each rows as item (item.publicId)}
						{@const working = isWorkingOn(line, item.publicId)}
						{@const retrying = working && item.urgent.includes('classifying-stalled')}
						{@const urgent = retrying ? 'retrying' : urgentLine(item, titles)}
						{@const problem = errorLine(item)}
						{@const badge = statusBadge(item.status)}
						{@const project = item.targetProject ? item.targetProject.split(/[\\/]/).pop() : '—'}
						<!-- one row, two lines (S4): the status chip in its own column beside a one-line
						     title (the full words in title), and under it why it needs the person, then the
						     project, the profile and the time -->
						<a
							class="row mail-row"
							class:unread={item.unread}
							href={resolve(`/work/${item.publicId}`)}
							data-id={item.publicId}
							title={urgent || problem ? `${item.title} — ${[urgent, problem].filter(Boolean).join('; ')}` : item.title}
						>
							<Badge variant={badge.variant} tone={badge.tone}>{statusLabel(item.status)}</Badge>
							<span class="mail-main">
								<span class="mail-top">
									<!-- common fate (B2): the item being classified or run wears the header's working dot -->
									{#if working}<span class="proc-dot is-working" aria-hidden="true"></span>{/if}
									<span class="row-title">{item.title}</span>
									{#if item.unread}<span class="unread-dot ui-tip" data-tip="unread" aria-label="unread"></span>{/if}
								</span>
								<span class="row-meta">
									{#if urgent}<span class="why">↳ {urgent}</span><span aria-hidden="true">·</span>{/if}
									{#if problem}<span class="why error">↳ {problem}</span><span aria-hidden="true">·</span>{/if}
									<span class="mono" title={item.targetProject ?? ''}>{project}</span>
									<span aria-hidden="true">·</span>
									<span class="mono">{profileLabel(item.profile)}</span>
									{#if item.deliveryLevel !== 'leave-local'}
										<span aria-hidden="true">·</span>
										<span class="mono">{DELIVERY_LABEL[item.deliveryLevel]}</span>
									{/if}
									<span aria-hidden="true">·</span>
									<span class="mono ui-num">{timeAgo(item.updatedAt)}</span>
								</span>
							</span>
						</a>
					{/each}
				{/if}
				<!-- the caption of the list: how many rows, 8px under the last one -->
				<div class="mail-end" aria-hidden="true">
					{#if inbox.tab === 'feed'}
						{inbox.events.length} milestone{inbox.events.length === 1 ? '' : 's'}
					{:else}
						{rows.length} item{rows.length === 1 ? '' : 's'}
					{/if}
				</div>
			</div>

			<!-- the Processor module keeps only what the status line above does not say: the last tick
			     and how the machine behaves — never the state word or the queue again. An empty list
			     already says it inside the empty state: one quiet state, one card. -->
			{#if !listEmpty}
				<section class="list-foot" aria-label="Processor">
					<div class="list-foot-head">
						<span class="kicker">Processor</span>
						<span class="mono ui-num">
							last tick {inbox.processor.lastTickAt ? timeAgo(inbox.processor.lastTickAt) : '—'}
						</span>
					</div>
					<!-- the on/off fact stays in the status line above; the foot says only how the machine behaves -->
					<p class="list-foot-body muted">
						The queue starts one run at a time, newest first — anything needing your judgement waits in Urgent.
					</p>
				</section>
			{/if}
		</div>

		<aside class="rail-col" aria-label="Runs, shortcuts and recent activity">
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
			<Rail active={tab} compact {recent} showBoard={false} />
		</aside>
	</div>
</div>
