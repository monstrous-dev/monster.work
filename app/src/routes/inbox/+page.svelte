<script lang="ts">
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';
	import SystemCheck from '$lib/components/SystemCheck.svelte';
	import { api } from '$lib/client/api';
	import { fmtDuration, timeAgo } from '$lib/client/format';
	import type { WorkItemWithRun } from '$lib/types';

	let { data }: { data: { items: WorkItemWithRun[] } } = $props();

	// Writable derived: the load's data is the base, a poll overrides it, the next navigation resets it.
	let items = $derived(data.items);
	let error = $state<string | null>(null);

	onMount(() => {
		let alive = true;
		const refresh = async () => {
			try {
				const r = await api.listItems();
				if (alive) {
					items = r.items;
					error = null;
				}
			} catch (e) {
				if (alive) error = e instanceof Error ? e.message : String(e);
			}
		};
		const t = setInterval(refresh, 3000);
		return () => {
			alive = false;
			clearInterval(t);
		};
	});
</script>

<svelte:head>
	<title>Inbox · monster.work</title>
</svelte:head>

<header class="page-head">
	<span class="kicker">Inbox</span>
	<h1 class="page-title">Work items</h1>
	<p class="page-sub">
		Everything filed, newest first. <a href={resolve('/inbox/new')}>File a new item</a> — it lands here in
		<em>intake</em> until you run it with zeroshot.
	</p>
</header>

<!-- Only once the call has an answer: a one-line verdict, or that the local server is unreachable. -->
<SystemCheck variant="strip" />

{#if error}
	<p class="notice error" role="alert">Lost the local server: {error}</p>
{/if}

{#if items.length === 0}
	<div class="empty">Nothing here yet. <a href={resolve('/inbox/new')}>File the first work item</a>.</div>
{:else}
	<div class="list">
		{#each items as item (item.publicId)}
			<a class="row card" href={resolve(`/work/${item.publicId}`)}>
				<div>
					<div class="row-title">{item.title}</div>
					<div class="row-meta">
						{timeAgo(item.updatedAt)}
						{#if item.targetProject}<span class="mono">· {item.targetProject}</span>{/if}
						{#if item.latestRun}
							· run {item.latestRun.status}{#if item.latestRun.finishedAt}&nbsp;{fmtDuration(
									item.latestRun.startedAt,
									item.latestRun.finishedAt
								)}{/if}
						{/if}
					</div>
				</div>
				<span class="badge st-{item.status}">{item.status}</span>
			</a>
		{/each}
	</div>
{/if}
