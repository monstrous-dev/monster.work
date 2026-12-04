<script lang="ts">
	import { api } from '$lib/client/api';
	import { fmtDuration, receiptRows, timeAgo } from '$lib/client/format';
	import Alert from '$lib/components/ui/Alert.svelte';
	import Badge from '$lib/components/ui/Badge.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Card from '$lib/components/ui/Card.svelte';
	import Input from '$lib/components/ui/Input.svelte';
	import Table from '$lib/components/ui/Table.svelte';
	import { statusBadge } from '$lib/components/ui/tones';
	import { runSentence } from '$lib/prose';
	import type { WorkItemDetail, ZeroshotReceipt } from '$lib/types';

	// The run ledger: every zeroshot run of the item — status, when, how long — and the receipt parsed
	// into a readable block. Operator notes land here too. A run whose sentence is the page's figure
	// (the failed one, on the outcome card) keeps a quiet row: the outcome is said once.
	let {
		item,
		figureRunId = null,
		onchange
	}: { item: WorkItemDetail; figureRunId?: number | null; onchange: (item: WorkItemDetail) => void } = $props();

	let note = $state('');
	let busyNote = $state(false);
	let error = $state<string | null>(null);

	async function addNote(e: SubmitEvent) {
		e.preventDefault();
		const text = note.trim();
		if (!text) return;
		busyNote = true;
		error = null;
		try {
			const r = await api.addNote(item.publicId, text);
			note = '';
			onchange(r.item);
		} catch (e) {
			error = e instanceof Error ? e.message : String(e);
		} finally {
			busyNote = false;
		}
	}

	/** The verdict in words: a finished run passed or paused for review; anything else is its status. */
	const verdict = (run: WorkItemDetail['runs'][number]): string =>
		run.status === 'done' ? 'passed' : run.status === 'review' ? 'paused for review' : run.status;
</script>

<Card kicker="Run ledger" aria-label="Run ledger">
	{#if item.runs.length === 0}
		<p class="muted" style="margin:0">No zeroshot run yet.</p>
	{:else}
		<Table caption="Zeroshot runs" columns={['Run', 'Status', 'Started', 'Duration']}>
			{#each item.runs as run (run.id)}
				{@const badge = statusBadge(run.status)}
				<tr class:run-live={run.status === 'running'}>
					<td class="ui-num">
						#{run.id}{#if run.runId}
							<span class="muted"> · {run.runId}</span>{/if}
					</td>
					<td><Badge variant={badge.variant} tone={badge.tone}>{verdict(run)}</Badge></td>
					<td class="ui-num">{timeAgo(run.startedAt)}</td>
					<td class="ui-num">{fmtDuration(run.startedAt, run.finishedAt)}</td>
				</tr>
				{#if run.error || run.summary || run.receipt}
					<tr class="run-detail">
						<td colspan="4">
							<!-- One sentence in zinc prose, never a payload; the raw receipt is a collapsed detail.
								 The figure's run says nothing here — the outcome card above already said it. -->
							{#if run.id !== figureRunId}
								<p class="run-sentence">{runSentence(run)}</p>
							{/if}
							{#if run.receipt}
								<details class="receipt">
									<summary>Raw receipt</summary>
									<dl class="rows receipt-rows">
										{#each receiptRows(run.receipt as ZeroshotReceipt) as [label, value] (label)}
											<dt>{label}</dt>
											<dd>{value}</dd>
										{/each}
									</dl>
								</details>
							{/if}
						</td>
					</tr>
				{/if}
			{/each}
		</Table>
	{/if}

	<form class="inline note-form" onsubmit={addNote} style="margin-top:14px">
		<Input bind:value={note} maxlength={2000} placeholder="Add a note — it lands in the feed" aria-label="Note" />
		<Button variant="outline" type="submit" disabled={busyNote || !note.trim()}>
			{busyNote ? 'Adding…' : 'Add note'}
		</Button>
	</form>
	{#if error}<Alert variant="destructive" role="alert" style="margin-top:10px">{error}</Alert>{/if}
</Card>
