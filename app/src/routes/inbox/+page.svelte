<script lang="ts">
	import { goto } from '$app/navigation';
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
	import {
		EVENT_LABEL,
		errorLine,
		fmtDuration,
		profileLabel,
		statusLabel,
		timeAgo,
		urgentLine,
		urgentTitle
	} from '$lib/client/format';
	import { inboxQuery, withProject, withTab } from '$lib/client/inbox-url';
	import type { InboxUrlState } from '$lib/client/inbox-url';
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

	// The headline belongs to the selected tab and is derived from that tab's own counts — never
	// from a mailbox-wide number that could contradict the tab bar beside it.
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
	const headline = $derived(
		count.unread > 0
			? `${count.unread} unread`
			: count.total > 0
				? `${count.total} ${count.total === 1 ? (tab === 'feed' ? 'milestone' : 'item') : tab === 'feed' ? 'milestones' : 'items'}, all read`
				: EMPTY_HEAD[tab]
	);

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
					api.inbox({ tab, project: inbox.project }, { pair: false }),
					// the rail's "Recent activity": the newest milestones, whatever tab is open
					api.inbox({ tab: 'feed', project: inbox.project }, { pair: false }).catch(() => null)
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
	<header class="page-head">
		<span class="kicker">Inbox</span>
		<h1 class="page-title">{TAB_LABEL[tab]}</h1>
		<div class="page-sub">
			<span>{headline}</span>
			{#if count.unread > 0}<span>· Reading an item marks it read; a new milestone makes it unread again.</span>{/if}
			<a href={resolve('/inbox/new')}>File a new item</a>
		</div>
	</header>

	{#if error}
		<Alert variant="destructive" role="alert">Lost the local server: {error}</Alert>
	{/if}

	<!-- Two thin strips share one row: what is running, and whether the machine checks out. -->
	<div class="strips">
		<div
			class="proc-strip {inbox.processor.active ? 'active' : inbox.processor.started ? '' : 'off'}"
			role="status"
			aria-live="polite"
		>
			<span class="proc-state" class:is-working={inbox.processor.active}>
				<Mark tone={inbox.processor.started ? null : 'attention'} />
				{!inbox.processor.started ? 'off' : inbox.processor.active ? 'working' : 'idle'}
			</span>
			{#if !inbox.processor.started}
				<span>The processor is off — nothing starts on its own.</span>
			{:else if inbox.processor.active}
				<span>
					Working on <strong>{inbox.processor.currentTitle}</strong>
					· {inbox.processor.phase === 'classifying' ? 'classifying' : 'a zeroshot run'}
					· {inbox.processor.queueDepth} more waiting · since {inbox.processor.startedAt
						? timeAgo(inbox.processor.startedAt)
						: 'just now'}
				</span>
			{:else}
				<span>the queue is clear{inbox.processor.queueDepth > 0 ? ` · ${inbox.processor.queueDepth} waiting for a slot` : ' · new items classify and run on their own'}</span>
			{/if}
			{#if inbox.processor.lastError}
				<span class="proc-error" title={inbox.processor.lastError}>{inbox.processor.lastError}</span>
			{/if}
			<a href={resolve('/settings')}>system</a>
		</div>

		<!-- Only once the call has an answer: a one-line verdict, or that the local server is unreachable. -->
		<SystemCheck variant="strip" />
	</div>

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
				<Button variant="outline" size="sm" type="button" onclick={() => go(withProject({ tab }, null))}>Clear</Button>
			{/if}
		</div>
	</div>

	<div class="workspace">
		<div
			id="inbox-panel"
			class="mail"
			role="tabpanel"
			tabindex="-1"
			aria-labelledby="tab-{tab}"
			bind:this={listEl}
			onkeydown={listKeys}
		>
			<!-- the module reads as a table whatever the row count: a column header, then the rows -->
			<div class="mail-head" aria-hidden="true">
				<span>Status</span>
				<span>{inbox.tab === 'feed' ? 'Milestone' : 'Title'}</span>
				<span>Project</span>
				<span>When</span>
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
						<a
							class="row feed-row"
							class:unread={ev.unread}
							href={resolve(`/work/${ev.publicId}`)}
							data-id={ev.publicId}
						>
							<Badge variant="tag" {tone}>{EVENT_LABEL[ev.kind] ?? ev.kind}</Badge>
							<div class="feed-main">
								<div class="feed-text">{ev.text}</div>
								<div class="row-meta">
									<span>{ev.title}</span>
									{#if ev.targetProject}<span class="mono">· {ev.targetProject}</span>{/if}
									<span>· {timeAgo(ev.createdAt)}</span>
								</div>
							</div>
							{#if ev.unread}<span class="unread-dot ui-tip" data-tip="unread" aria-label="unread"></span>{/if}
						</a>
					{/each}
				{/if}
			{:else if rows.length === 0}
				<div class="empty">
					{#if tab === 'urgent'}
						New milestones and anything that needs you land in this view.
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
					{@const urgent = urgentLine(item, titles)}
					{@const problem = errorLine(item)}
					{@const badge = statusBadge(item.status)}
					<a
						class="row mail-row"
						class:unread={item.unread}
						href={resolve(`/work/${item.publicId}`)}
						data-id={item.publicId}
						title={urgentTitle(item.urgent)}
					>
						<span class="mail-cell mail-status">
							<Badge variant={badge.variant} tone={badge.tone}>{statusLabel(item.status)}</Badge>
						</span>
						<span class="mail-cell mail-main">
							<span class="mail-top">
								<span class="row-title">{item.title}</span>
								{#if item.unread}<span class="unread-dot ui-tip" data-tip="unread" aria-label="unread"></span>{/if}
							</span>
							<span class="row-meta">
								<Badge variant="outline" class="ui-mono">{profileLabel(item.profile)}</Badge>
								{#if item.latestRun && item.latestRun.finishedAt}
									<span>· run {item.latestRun.status} · {fmtDuration(item.latestRun.startedAt, item.latestRun.finishedAt)}</span>
								{/if}
							</span>
							{#if urgent}<span class="mail-line urgent">↳ {urgent}</span>{/if}
							{#if problem}<span class="mail-line error">↳ {problem}</span>{/if}
						</span>
						<span class="mail-cell mail-project mono" title={item.targetProject ?? ''}>
							{#if item.targetProject}{item.targetProject.split(/[\\/]/).pop()}{:else}—{/if}
						</span>
						<span class="mail-cell mail-when mono ui-num">{timeAgo(item.updatedAt)}</span>
						{#if item.deliveryLevel !== 'leave-local'}
							<Badge variant="outline" class="ui-mono">{item.deliveryLevel}</Badge>
						{/if}
					</a>
				{/each}
			{/if}
			<!-- the region owns its height: the footer sits at the bottom whether 1 row or 50 -->
			<div class="mail-end" aria-hidden="true">
				{#if inbox.tab === 'feed'}
					{inbox.events.length} milestone{inbox.events.length === 1 ? '' : 's'}
				{:else}
					{rows.length} item{rows.length === 1 ? '' : 's'}
				{/if}
				· end of list
			</div>
		</div>

		<section class="list-foot" aria-label="Processor">
			<div class="list-foot-head">
				<span class="kicker">Processor</span>
				<span class="mono ui-num">{inbox.processor.started ? (inbox.processor.active ? 'working' : 'idle') : 'off'} · {inbox.processor.queueDepth} queued</span>
			</div>
			{#if inbox.processor.active && inbox.processor.currentTitle}
				<p class="list-foot-body">
					{#if inbox.processor.phase === 'classifying'}Classifying{:else}Running{/if}
					<b>{inbox.processor.currentTitle}</b>
					{#if inbox.processor.lastTickAt}<span class="muted">· last tick {timeAgo(inbox.processor.lastTickAt)}</span>{/if}
				</p>
			{:else if inbox.processor.started}
				<p class="list-foot-body muted">
					Armed. New items classify on their own; the queue starts one run at a time, newest first. Anything that needs your judgement waits in Urgent.
				</p>
			{:else}
				<p class="list-foot-body muted">Off — nothing runs until you start it from the item's page.</p>
			{/if}
		</section>

		<aside class="rail-col" aria-label="Board, runs and shortcuts">
			<Rail active={tab} compact {recent} />
		</aside>
	</div>
</div>
