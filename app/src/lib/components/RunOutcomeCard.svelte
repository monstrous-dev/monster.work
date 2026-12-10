<script lang="ts">
	import { resolve } from '$app/paths';
	import { api } from '$lib/client/api';
	import type { RunSummary } from '$lib/types';
	import Button from '$lib/components/ui/Button.svelte';
	import Badge from '$lib/components/ui/Badge.svelte';
	import FailureEvidence from '$lib/components/FailureEvidence.svelte';

	// The outcome moment, in the conversation (the workbench spec §11.5): a run settled and the
	// card drops into the chat — the person iterates from HERE, one affordance per state. The
	// words never promise more than the engine does: a running cluster takes no messages, so
	// steering always says "the next run".

	let {
		run,
		onadjust,
		ongate
	}: {
		/** The settled run as the ledger holds it. */
		run: RunSummary;
		/** Focus the composer pre-filled with the "adjust" prefix (the card's one verb). */
		onadjust?: (prefix: string) => void;
		/** The run's state was acted on (approved/rejected/resumed) — the caller refreshes. */
		ongate?: () => void;
	} = $props();

	let busy = $state(false);
	let error = $state<string | null>(null);

	const failed = $derived(run.status === 'failed');
	const done = $derived(run.status === 'done');
	const reason = $derived(run.error ?? run.summary ?? '');

	async function resume() {
		if (busy) return;
		busy = true;
		error = null;
		try {
			await api.resumeRun(run.id, 'Continue from here — fix what the last run got wrong.');
			ongate?.();
		} catch (e) {
			error = e instanceof Error ? e.message : String(e);
		} finally {
			busy = false;
		}
	}

	// Gate decisions are per ITEM, not per run — the same approve/reject the item page's gate uses.
	async function decide(kind: 'approve' | 'reject') {
		if (busy) return;
		busy = true;
		error = null;
		try {
			const item = await api.item(String(run.workItemId));
			if (kind === 'approve') await api.approve(item.publicId);
			else await api.reject(item.publicId);
			ongate?.();
		} catch (e) {
			error = e instanceof Error ? e.message : String(e);
		} finally {
			busy = false;
		}
	}
</script>

<div class="outcome" class:is-failed={failed}>
	<div class="outcome-head">
		<Badge variant={failed ? 'outline' : 'default'} tone={failed ? 'danger' : done ? 'ok' : null}>{run.status}</Badge>
		<span class="outcome-title">
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- an app route -->
			<a href={resolve(`/work/${run.workItemId}`)}>run #{run.id}</a>
		</span>
		<span class="outcome-when">{run.finishedAt ? new Date(run.finishedAt).toLocaleTimeString() : ''}</span>
	</div>
	{#if reason}
		<p class="outcome-note">{reason}</p>
	{/if}
	{#if failed}
		<!-- The failed run's evidence in full (the item chat panel's AC): the receipt's fields and the
			 complete summary text, plus the artifact link — the card iterates from HERE. -->
		<FailureEvidence {run} />
	{/if}
	{#if error}
		<p class="outcome-error" role="alert">{error}</p>
	{/if}
	<div class="outcome-actions">
		{#if failed}
			<Button size="sm" type="button" disabled={busy} onclick={resume}>Resume with note</Button>
		{:else if done}
			<Button size="sm" type="button" disabled={busy} onclick={() => decide('approve')}>Approve</Button>
			<Button size="sm" variant="outline" type="button" disabled={busy} onclick={() => decide('reject')}>Reject</Button>
		{/if}
		<Button size="sm" variant="link" type="button" onclick={() => onadjust?.('Adjust the last run: ')}>
			Adjust &amp; rerun
		</Button>
		<Button size="sm" variant="link" type="button" onclick={() => onadjust?.('File a follow-up: ')}>
			File follow-up
		</Button>
	</div>
</div>

<style>
	.outcome {
		border: 1px solid hsl(var(--border));
		border-radius: 10px;
		padding: 10px 12px;
		margin: 8px 0;
		background: hsl(var(--muted) / 0.3);
	}
	.outcome.is-failed {
		border-color: hsl(var(--destructive) / 0.5);
	}
	.outcome-head {
		display: flex;
		align-items: center;
		gap: 10px;
	}
	.outcome-title a {
		color: inherit;
	}
	.outcome-when {
		margin-left: auto;
		font-size: 12px;
		color: hsl(var(--muted-foreground));
	}
	.outcome-note {
		margin: 6px 0 0;
		font-size: 13px;
		color: hsl(var(--muted-foreground));
		white-space: pre-wrap;
	}
	.outcome-error {
		margin: 6px 0 0;
		font-size: 13px;
		color: hsl(var(--destructive));
	}
	.outcome-actions {
		display: flex;
		gap: 8px;
		margin-top: 10px;
		flex-wrap: wrap;
	}
</style>
