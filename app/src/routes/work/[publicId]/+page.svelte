<script lang="ts">
	import { onMount } from 'svelte';
	import { api } from '$lib/client/api';
	import { fmtDuration, timeAgo } from '$lib/client/format';
	import type { WorkItemDetail } from '$lib/types';
	import ChatPanel from './ChatPanel.svelte';

	let { data }: { data: { item: WorkItemDetail } } = $props();

	// Writable derived: the load's data is the base; starting a run or a poll overrides it, the next
	// navigation resets it.
	let item = $derived(data.item);
	let error = $state<string | null>(null);
	let starting = $state(false);

	const running = $derived(item.status === 'running' || starting);

	// POST /api/items/:id/run — spawns one zeroshot cluster; the ledger row exists before the child does.
	async function run() {
		starting = true;
		error = null;
		try {
			const r = await api.runItem(item.publicId);
			item = r.item;
		} catch (e) {
			error = e instanceof Error ? e.message : String(e);
		} finally {
			starting = false;
		}
	}

	// While a run is live, follow it.
	onMount(() => {
		let alive = true;
		const t = setInterval(async () => {
			if (item.status !== 'running') return;
			try {
				const fresh = await api.item(item.publicId);
				if (alive) item = fresh;
			} catch {
				/* the next tick retries */
			}
		}, 3000);
		return () => {
			alive = false;
			clearInterval(t);
		};
	});
</script>

<svelte:head>
	<title>{item.title} · monster.work</title>
</svelte:head>

<header class="page-head">
	<span class="kicker">Work item</span>
	<h1 class="page-title">{item.title}</h1>
	<p class="page-sub">
		<span class="badge st-{item.status}">{item.status}</span>
		<span class="muted">filed {timeAgo(item.createdAt)} · updated {timeAgo(item.updatedAt)}</span>
	</p>
</header>

{#if error}
	<p class="notice error" role="alert">{error}</p>
{/if}

<div class="grid-2">
	<section class="stack">
		<div class="card card-pad">
			<span class="kicker card-kicker">Spec</span>
			<pre class="spec">{item.spec}</pre>
		</div>
		<div class="card card-pad">
			<span class="kicker card-kicker">Conversation</span>
			<ChatPanel publicId={item.publicId} />
		</div>
		<div class="card card-pad">
			<span class="kicker card-kicker">Runs</span>
			{#if item.runs.length === 0}
				<p class="muted" style="margin:0">No zeroshot run yet.</p>
			{:else}
				<div class="list">
					{#each item.runs as run (run.id)}
						<div class="card card-pad" style="box-shadow:none">
							<div class="inline" style="justify-content:space-between">
								<span class="badge st-{run.status}">{run.status}</span>
								<span class="muted mono">
									#{run.id}{#if run.runId}
										· {run.runId}{/if} · {timeAgo(run.startedAt)} · {fmtDuration(run.startedAt, run.finishedAt)}
								</span>
							</div>
							{#if run.error}
								<p class="notice error" style="margin-top:10px">{run.error}</p>
							{:else if run.summary}
								<p class="spec" style="margin-top:10px;background:var(--sand)">{run.summary}</p>
							{/if}
						</div>
					{/each}
				</div>
			{/if}
		</div>
	</section>

	<aside class="stack">
		<div class="card card-pad">
			<span class="kicker card-kicker">Execute</span>
			<div class="inline">
				<button class="btn primary" onclick={run} disabled={running}>Run with zeroshot</button>
			</div>
			<p class="muted" style="margin:10px 0 0;font-size:13px">
				Spawns <code>zeroshot run spec.md --no-isolation --provider pi</code> with a 20-minute rope. Zeroshot's own review
				gates and verdicts apply; the outcome lands in Runs.
			</p>
		</div>
		<dl class="rows card card-pad">
			<span class="kicker card-kicker" style="grid-column:1/-1">Item</span>
			<dt>Target project</dt>
			<dd>
				{#if item.targetProject}<span class="mono">{item.targetProject}</span>
				{:else}<span class="muted">none</span>{/if}
			</dd>
			<dt>Profile</dt>
			<dd><span class="mono">{item.profile ?? 'default'}</span></dd>
			<dt>Latest run id</dt>
			<dd>
				{#if item.runId}<span class="mono">{item.runId}</span>
				{:else}<span class="muted">—</span>{/if}
			</dd>
			<dt>Public id</dt>
			<dd><span class="mono">{item.publicId}</span></dd>
		</dl>
	</aside>
</div>
