<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { onMount, tick } from 'svelte';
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
	import { INBOX_TABS, type InboxResponse } from '$lib/types';

	// The mailbox (ADR-0010): eight tabs, a project scope, a processor strip, and rows that are
	// either items or — on the feed — the milestones themselves. The tab and the project live in
	// the URL, so a view is a link; the page's 3 s poll keeps it honest while the tab is visible.

	let { data }: { data: InboxResponse } = $props();

	// Writable derived: the load's data is the base, a poll overrides it, the next navigation resets it.
	let inbox = $derived(data);
	let error = $state<string | null>(null);
	let listEl = $state<HTMLElement | null>(null);

	const tab = $derived(inbox.tab);
	const rows = $derived(inbox.tab === 'feed' ? [] : inbox.items);
	const titles = $derived(new Map(rows.map((i) => [i.publicId, i.title])));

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
				const r = await api.inbox({ tab, project: inbox.project }, { pair: false });
				if (!alive) return;
				inbox = r;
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

<header class="page-head">
	<span class="kicker">Inbox</span>
	<h1 class="page-title">{TAB_LABEL[tab]}</h1>
	<p class="page-sub">
		{#if inbox.counts.unreadInbox > 0}
			<strong>{inbox.counts.unreadInbox}</strong> unread. Reading an item marks it read; a new milestone makes it unread again.
		{:else}
			Nothing unread. New milestones and anything that needs you land here.
		{/if}
		<a href={resolve('/inbox/new')}>File a new item</a>
	</p>
</header>

<!-- Only once the call has an answer: a one-line verdict, or that the local server is unreachable. -->
<SystemCheck variant="strip" />

<div
	class="proc-strip {inbox.processor.active ? 'active' : inbox.processor.started ? '' : 'off'}"
	role="status"
	aria-live="polite"
>
	<span class="proc-dot" aria-hidden="true"></span>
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
		<span>Processor idle{inbox.processor.queueDepth > 0 ? ` · ${inbox.processor.queueDepth} waiting` : ''}</span>
	{/if}
	{#if inbox.processor.lastError}
		<span class="proc-error" title={inbox.processor.lastError}>{inbox.processor.lastError}</span>
	{/if}
	<a href={resolve('/settings')}>system</a>
</div>

{#if error}
	<p class="notice error" role="alert">Lost the local server: {error}</p>
{/if}

<div class="tabs" role="tablist" aria-label="Inbox tabs">
	{#each INBOX_TABS as t (t)}
		{@const n = inbox.counts.tabs[t]}
		<button
			id="tab-{t}"
			class="tab"
			class:active={t === tab}
			type="button"
			role="tab"
			aria-selected={t === tab}
			aria-controls="inbox-panel"
			onclick={() => go(withTab({ project: inbox.project }, t))}
		>
			{TAB_LABEL[t]}
			<span class="tab-count">{n.total}</span>
			{#if n.unread > 0}<span class="unread-dot" title="{n.unread} unread" aria-label="{n.unread} unread"></span>{/if}
		</button>
	{/each}
</div>

<div class="scope">
	<span class="kicker">Project</span>
	<select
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
	</select>
	{#if inbox.project}
		<button class="btn" type="button" onclick={() => go(withProject({ tab }, null))}>Clear</button>
	{/if}
</div>

<div
	id="inbox-panel"
	class="mail"
	role="tabpanel"
	tabindex="-1"
	aria-labelledby="tab-{tab}"
	bind:this={listEl}
	onkeydown={listKeys}
>
	{#if inbox.tab === 'feed'}
		{#if inbox.events.length === 0}
			<div class="empty">
				<strong>Only milestones land here.</strong><br />
				A run that passes, fails, or reaches a gate — and notes you write. Filing, classifying and starting a run are plumbing,
				not news. <a href={resolve('/inbox?tab=open')}>See what is open</a>.
			</div>
		{:else}
			{#each inbox.events as ev (ev.id)}
				<a
					class="row card feed-row"
					class:unread={ev.unread}
					href={resolve(`/work/${ev.publicId}`)}
					data-id={ev.publicId}
				>
					<span class="ev ev-{ev.kind}">{EVENT_LABEL[ev.kind] ?? ev.kind}</span>
					<div class="feed-main">
						<div class="feed-text">{ev.text}</div>
						<div class="row-meta">
							{ev.title}{#if ev.targetProject}<span class="mono"> · {ev.targetProject}</span>{/if} · {timeAgo(
								ev.createdAt
							)}
						</div>
					</div>
					{#if ev.unread}<span class="unread-dot" title="unread" aria-label="unread"></span>{/if}
				</a>
			{/each}
		{/if}
	{:else if rows.length === 0}
		<div class="empty">
			{#if tab === 'urgent'}
				Nothing needs you right now.
			{:else if tab === 'errors'}
				No failed or refused runs.
			{:else if tab === 'open'}
				Nothing open. <a href={resolve('/inbox/new')}>File the next work item</a>.
			{:else if tab === 'in-progress'}
				No run is live.
			{:else if tab === 'in-review'}
				Nothing is waiting for your yes.
			{:else if tab === 'done'}
				Nothing has finished yet.
			{:else}
				Nothing closed yet.
			{/if}
		</div>
	{:else}
		{#each rows as item (item.publicId)}
			{@const urgent = urgentLine(item, titles)}
			{@const problem = errorLine(item)}
			<a
				class="row card mail-row"
				class:unread={item.unread}
				href={resolve(`/work/${item.publicId}`)}
				data-id={item.publicId}
				title={urgentTitle(item.urgent)}
			>
				<div>
					<div class="mail-top">
						<span class="badge st-{item.status}">{statusLabel(item.status)}</span>
						<span class="row-title">{item.title}</span>
						{#if item.unread}<span class="unread-dot" title="unread" aria-label="unread"></span>{/if}
					</div>
					<div class="row-meta">
						<span class="pchip">{profileLabel(item.profile)}</span>
						{#if item.targetProject}<span class="mono">· {item.targetProject}</span>{/if}
						· {timeAgo(item.updatedAt)}
						{#if item.latestRun && item.latestRun.finishedAt}
							· run {item.latestRun.status} {fmtDuration(item.latestRun.startedAt, item.latestRun.finishedAt)}
						{/if}
					</div>
					{#if urgent}<div class="mail-line urgent">↳ {urgent}</div>{/if}
					{#if problem}<div class="mail-line error">↳ {problem}</div>{/if}
				</div>
				{#if item.deliveryLevel !== 'leave-local'}<span class="pchip">{item.deliveryLevel}</span>{/if}
			</a>
		{/each}
	{/if}
</div>
