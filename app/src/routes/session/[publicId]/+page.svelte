<script lang="ts">
	import { goto, invalidateAll } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';
	import { api } from '$lib/client/api';
	import { statusLabel, timeAgo } from '$lib/client/format';
	import type { SessionPage } from '$lib/types';
	import Badge from '$lib/components/ui/Badge.svelte';
	import Card from '$lib/components/ui/Card.svelte';
	import PageRail from '$lib/components/PageRail.svelte';
	import type { RunStatus } from '$lib/types';

	// The raw session transcript (2026-12-10): what a run's workers actually said and did, in order,
	// from zeroshot's own message ledger — rendered as a chat window. Nothing here is boiled down:
	// the runs ledger's accordion holds the one-line evidence, this page holds the whole truth.

	let { data }: { data: { page: SessionPage | null; error: string | null } } = $props();

	let page = $derived(data.page);
	let error = $derived(data.error);
	let messages = $derived(page?.run?.messages ?? []);
	const statusTone = (status: string): 'ok' | 'warn' | 'danger' | 'neutral' =>
		status === 'done' ? 'ok' : status === 'failed' ? 'danger' : status === 'review' ? 'warn' : 'neutral';

	// A live run keeps talking: follow it every 5 s until it settles (same cadence the inbox uses).
	let following = $state(false);
	$effect(() => {
		const runStatus = page?.run?.status;
		const runId = page?.run?.id;
		if (runStatus !== 'running' || !runId) {
			following = false;
			return;
		}
		following = true;
		const t = setInterval(async () => {
			try {
				const fresh = await api.session(page?.item.publicId ?? '', runId);
				if (fresh.run?.status !== 'running' || fresh.run.messages.length !== messages.length) {
					// re-run the load through the router so the page state stays the one truth
					await invalidateAll();
				}
			} catch {
				/* a lost server mid-follow: the next tick retries */
			}
		}, 5000);
		return () => clearInterval(t);
	});

	const clock = (at: number): string => new Date(at).toLocaleTimeString(undefined, { hour12: false });

	function pickRun(e: Event) {
		const id = (e.currentTarget as HTMLSelectElement).value;
		// eslint-disable-next-line svelte/no-navigation-without-resolve -- an app route with a query
		void goto(`${resolve(`/session/${page?.item.publicId ?? ''}`)}?run=${id}`, { keepFocus: true, noScroll: true });
	}
</script>

<svelte:head>
	<title>Session · {page?.item.title ?? 'monster.work'}</title>
</svelte:head>

<header class="page-head">
	<h1 class="page-title">{page?.item.title ?? 'Session'}</h1>
</header>

{#if error}
	<p class="session-empty">{error}</p>
{:else if !page}
	<p class="session-empty">Loading…</p>
{:else if !page.run}
	<p class="session-empty">
		No transcript for this run — it never reached the engine (no zeroshot run id), or its records are gone.
	</p>
{:else if messages.length === 0}
	<p class="session-empty">This run's transcript is empty — the cluster started but said nothing yet.</p>
{:else}
	<div class="session-stream" aria-label="Session transcript">
		{#each messages as m, i (i)}
			{#if m.kind === 'tool'}
				<div class="session-tool mono">
					{#if m.at}<time>{clock(m.at)}</time>{/if}
					<span class="session-sender">{m.sender}</span>
					<span class="session-tool-text">{m.text}</span>
				</div>
			{:else}
				<div class="session-msg">
					<div class="session-msg-head">
						<span class="session-sender">{m.sender}</span>
						{#if m.at}<time class="muted">{clock(m.at)}</time>{/if}
					</div>
					<div class="session-msg-text">{m.text}</div>
				</div>
			{/if}
		{/each}
		{#if page.run.truncated}
			<p class="session-note">Showing the first 800 messages of this run — the rest is in the ledger on disk.</p>
		{/if}
	</div>
{/if}

<PageRail label="Run">
	<div class="rail">
		<Card kicker="Run" compact>
			{#if page && page.runs.length > 0}
				<label class="session-runpick">
					<span>Run</span>
					<select value={page.run?.id ?? ''} onchange={pickRun}>
						{#each page.runs as r (r.id)}
							<option value={r.id}>#{r.id} · {statusLabel(r.status as RunStatus)} · {timeAgo(r.startedAt)}</option>
						{/each}
					</select>
				</label>
				{#if page.run}
					<Badge variant="tag" tone={statusTone(page.run.status)}>{statusLabel(page.run.status as RunStatus)}</Badge>
					<span class="muted">started {timeAgo(page.runs.find((r) => r.id === page?.run?.id)?.startedAt ?? '')}</span>
					{#if following}<span class="session-live">following…</span>{/if}
				{/if}
			{:else}
				<p class="muted">No runs recorded for this session yet.</p>
			{/if}
		</Card>
	</div>
</PageRail>

<style>
	.session-runpick {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		font-size: 12px;
		color: hsl(var(--muted-foreground));
	}
	.session-runpick select {
		font-size: 12px;
		padding: 3px 6px;
		border: 1px solid hsl(var(--border));
		border-radius: var(--radius-sm);
		background: hsl(var(--background));
		color: hsl(var(--foreground));
	}
	.session-live {
		font-family: var(--font-mono);
		font-size: 11px;
		color: hsl(var(--muted-foreground));
	}
	.session-empty {
		margin-top: 24px;
		font-size: 13px;
		color: hsl(var(--muted-foreground));
	}
	.session-stream {
		margin-top: 16px;
		display: grid;
		gap: 10px;
		min-width: 0;
	}
	.session-msg {
		border: 1px solid hsl(var(--border));
		border-radius: var(--radius);
		padding: 8px 10px;
		max-width: 72ch;
	}
	.session-msg-head {
		display: flex;
		align-items: baseline;
		gap: 8px;
		margin-bottom: 4px;
	}
	.session-sender {
		font-family: var(--font-mono);
		font-size: 11px;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		color: hsl(var(--muted-foreground));
	}
	.session-msg-head time {
		font-size: 11px;
	}
	.session-msg-text {
		font-size: 13.5px;
		line-height: 1.55;
		white-space: pre-wrap;
		word-break: break-word;
	}
	.session-tool {
		display: flex;
		align-items: baseline;
		gap: 8px;
		font-size: 12px;
		color: hsl(var(--muted-foreground));
		padding-left: 12px;
		min-width: 0;
	}
	.session-tool time {
		flex: none;
		font-size: 11px;
	}
	.session-tool-text {
		white-space: pre-wrap;
		word-break: break-word;
		min-width: 0;
	}
	.session-note {
		margin: 8px 0 0;
		font-size: 12px;
		color: hsl(var(--muted-foreground));
	}
</style>
