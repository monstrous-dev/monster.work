<script lang="ts">
	import { onMount } from 'svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import { updater, maybeCheckOnStartup } from '$lib/updater.svelte';

	// The update toast — app level, so it survives every route (data.monster's own placement).
	// It checks once on start, stays until dismissed by hand, and never reloads anything the person
	// did not ask for: an offered update shows "Update now" (local) or "Reload" (a stale page), and
	// a finished one shows what it did.

	onMount(() => {
		maybeCheckOnStartup();
	});

	const s = $derived(updater.state);
	const hosted = $derived(s.scope === 'hosted');
	const busy = $derived(s.status === 'installing' || s.status === 'checking');
</script>

{#if s.toastVisible && (s.toastDone || s.stalePage || s.updateAvailable || s.status === 'error' || s.status === 'installing')}
	<aside class="up-toast" role="status" aria-live="polite" aria-label="Update">
		<div class="up-head">
			<span class="up-kicker">
				{#if s.toastDone}
					Updated
				{:else if s.status === 'installing'}
					Updating
				{:else if s.status === 'error'}
					Update failed
				{:else}
					Update available
				{/if}
			</span>
			<button type="button" class="up-x" onclick={() => updater.dismissUpdateToast()} aria-label="Dismiss">
				<svg
					viewBox="0 0 24 24"
					width="13"
					height="13"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					aria-hidden="true"
				>
					<path d="M18 6 6 18M6 6l12 12" />
				</svg>
			</button>
		</div>

		<p class="up-line">
			{#if s.toastDone}
				The app is updated to <span class="mono">{s.serverCommit}</span>. Reload to run the new build.
			{:else if s.status === 'error'}
				{s.error ?? 'The update did not finish.'}
			{:else if s.stalePage}
				This page is running <span class="mono">{s.pageCommit}</span>; your app is on
				<span class="mono">{s.serverCommit}</span>. Reload to match it.
			{:else if hosted}
				A newer version is live. Reload to pick it up.
			{:else}
				<span class="mono">{s.serverCommit}</span> → <span class="mono">{s.latest}</span>
				{#if s.behind > 0}&nbsp;· {s.behind} commit{s.behind === 1 ? '' : 's'}{/if}
			{/if}
		</p>

		{#if s.steps.length > 0 && !s.toastDone}
			<ol class="up-steps">
				{#each s.steps as step (step.name)}
					<li class:is-bad={!step.ok}>{step.ok ? '✓' : '✕'} <span class="mono">{step.name}</span></li>
				{/each}
			</ol>
		{/if}

		<div class="up-actions">
			{#if s.toastDone || s.stalePage}
				<Button variant="default" type="button" onclick={() => updater.reloadPage()}>Reload</Button>
			{:else if s.updateAvailable && !hosted}
				<Button variant="default" type="button" disabled={busy} onclick={() => updater.applyUpdate()}>
					{busy ? 'Updating…' : 'Update now'}
				</Button>
			{:else if s.status === 'error' && !s.toastDone}
				<Button variant="outline" type="button" onclick={() => updater.checkForUpdates()}>Try again</Button>
			{/if}
			<Button variant="ghost" type="button" onclick={() => updater.dismissUpdateToast()}>Later</Button>
		</div>
	</aside>
{/if}

<style>
	.up-toast {
		position: fixed;
		right: 16px;
		bottom: 16px;
		z-index: 70;
		width: min(340px, calc(100vw - 32px));
		padding: 12px;
		border: 1px solid hsl(var(--border));
		border-radius: var(--radius);
		background: hsl(var(--popover));
		color: hsl(var(--popover-foreground));
		box-shadow: 0 8px 24px hsl(var(--foreground) / 0.12);
	}
	.up-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
	}
	.up-kicker {
		font-family: var(--font-mono);
		font-size: 10px;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: hsl(var(--muted-foreground));
	}
	.up-x {
		display: grid;
		place-items: center;
		width: 20px;
		height: 20px;
		border: 0;
		border-radius: var(--radius-sm);
		background: none;
		color: hsl(var(--muted-foreground));
		cursor: pointer;
	}
	.up-x:hover {
		background: hsl(var(--accent));
		color: hsl(var(--foreground));
	}
	.up-line {
		margin: 6px 0 0;
		font-size: 13px;
		line-height: 1.5;
	}
	.up-steps {
		margin: 6px 0 0;
		padding: 0;
		list-style: none;
		font-size: 11px;
		color: hsl(var(--muted-foreground));
	}
	.up-steps li.is-bad {
		color: hsl(var(--destructive));
	}
	.up-actions {
		display: flex;
		gap: 6px;
		margin-top: 10px;
	}
</style>
