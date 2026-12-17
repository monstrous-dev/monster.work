<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { api } from '$lib/client/api';
	import { timeAgo } from '$lib/client/format';
	import type { LiveRun } from '$lib/types';
	import Button from '$lib/components/ui/Button.svelte';

	// The reopen modal (2026-12-10): when the person closed the app, the server kept working —
	// clusters don't live in the browser. On the next boot this asks, once: keep them running,
	// or stop them. Nothing shows while the answer is still loading, and a load failure is
	// silence — a modal must never be the thing that breaks the app's first paint.

	let { onclose }: { onclose?: () => void } = $props();

	let runs = $state<LiveRun[] | null>(null);
	let busy = $state(false);
	let error = $state<string | null>(null);
	let dismissed = $state(false);
	// The modal owns its own visibility: every way out (keep, stop all, the last row stopped)
	// dismisses it here. The layout renders <InflightModal /> bare — no onclose — so a callback
	// alone could never close it, and the overlay would block the whole app behind a dead dialog
	// (2026-12-17: exactly that, "no button does anything"). onclose stays as a signal for
	// callers that want to know, never as the only way out.

	onMount(async () => {
		try {
			runs = (await api.inflight()).runs;
		} catch {
			runs = [];
		}
	});

	async function stopOne(id: number) {
		busy = true;
		error = null;
		try {
			await api.runStop(id);
			runs = (runs ?? []).filter((r) => r.id !== id);
			if ((runs ?? []).length === 0) {
				dismissed = true;
				onclose?.();
			}
		} catch (e) {
			error = e instanceof Error ? e.message : String(e);
		} finally {
			busy = false;
		}
	}

	async function stopAll() {
		busy = true;
		error = null;
		try {
			for (const r of runs ?? []) {
				await api.runStop(r.id).catch(() => undefined); // stop the rest even if one refuses
			}
			runs = [];
			dismissed = true;
			onclose?.();
		} finally {
			busy = false;
		}
	}

	function keep() {
		dismissed = true;
		onclose?.();
	}
</script>

{#if !dismissed && runs && runs.length > 0}
	<div class="ui-overlay" role="presentation"></div>
	<div class="ui-dialog inflight-dialog" role="dialog" aria-modal="true" aria-label="Sessions in flight">
		<span class="inflight-kicker">In flight</span>
		<h2 class="inflight-title">Sessions still running</h2>
		<p class="inflight-note">
			These kept running on your machine while you were away. Continue them, or stop them now.
		</p>
		<ul class="inflight-runs">
			{#each runs as r (r.id)}
				<li class="inflight-row">
					<a href={resolve(`/work/${r.publicId}`)}>{r.title}</a>
					<span class="inflight-meta mono">#{r.id} · started {timeAgo(r.startedAt)}</span>
					<Button variant="outline" size="sm" type="button" disabled={busy} onclick={() => stopOne(r.id)}>Stop</Button>
				</li>
			{/each}
		</ul>
		{#if error}<p class="inflight-error">{error}</p>{/if}
		<div class="inflight-actions">
			<Button variant="default" type="button" disabled={busy} onclick={stopAll}>
				{busy ? 'Stopping…' : `Stop all (${runs.length})`}
			</Button>
			<Button variant="ghost" type="button" disabled={busy} onclick={keep}>Keep them running</Button>
		</div>
	</div>
{/if}

<style>
	.inflight-dialog {
		width: min(520px, calc(100vw - 32px));
		display: grid;
		gap: 10px;
	}
	.inflight-kicker {
		font-family: var(--font-mono);
		font-size: 10px;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: hsl(var(--muted-foreground));
	}
	.inflight-title {
		margin: 0;
		font-size: 18px;
		font-weight: 600;
	}
	.inflight-note {
		margin: 0;
		font-size: 13px;
		line-height: 1.5;
		color: hsl(var(--muted-foreground));
	}
	.inflight-runs {
		margin: 4px 0 0;
		padding: 0;
		list-style: none;
		display: grid;
		gap: 6px;
	}
	.inflight-row {
		display: flex;
		align-items: center;
		gap: 10px;
		border: 1px solid hsl(var(--border));
		border-radius: var(--radius-sm);
		padding: 8px 10px;
	}
	.inflight-row a {
		flex: 1;
		min-width: 0;
		font-size: 13.5px;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.inflight-meta {
		flex: none;
		font-size: 11px;
		color: hsl(var(--muted-foreground));
	}
	.inflight-error {
		margin: 0;
		font-size: 12px;
		color: hsl(var(--destructive));
	}
	.inflight-actions {
		display: flex;
		gap: 8px;
		margin-top: 4px;
	}
</style>
