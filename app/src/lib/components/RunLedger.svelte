<script lang="ts">
	import { api } from '$lib/client/api';
	import { fmtDuration, receiptRows, timeAgo } from '$lib/client/format';
	import type { WorkItemDetail, ZeroshotReceipt } from '$lib/types';

	// The run ledger: every zeroshot run of the item — status, when, how long, what it amounted to
	// — and the receipt parsed into a readable block. Operator notes land here too.
	let { item, onchange }: { item: WorkItemDetail; onchange: (item: WorkItemDetail) => void } = $props();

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

	const verdict = (run: WorkItemDetail['runs'][number]): string =>
		run.status === 'done' ? 'passed' : run.status === 'review' ? 'paused for review' : run.status;
</script>

<section class="card card-pad" aria-label="Run ledger">
	<span class="kicker card-kicker">Run ledger</span>
	{#if item.runs.length === 0}
		<p class="muted" style="margin:0">No zeroshot run yet.</p>
	{:else}
		<div class="list">
			{#each item.runs as run (run.id)}
				<div class="card card-pad run" class:live={run.status === 'running'}>
					<div class="inline" style="justify-content:space-between">
						<span class="inline">
							<span class="badge st-{run.status}">{run.status}</span>
							<strong>{verdict(run)}</strong>
						</span>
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
					{#if run.receipt}
						<details class="receipt">
							<summary>Receipt</summary>
							<dl class="rows receipt-rows">
								{#each receiptRows(run.receipt as ZeroshotReceipt) as [label, value] (label)}
									<dt>{label}</dt>
									<dd>{value}</dd>
								{/each}
							</dl>
						</details>
					{/if}
				</div>
			{/each}
		</div>
	{/if}

	<form class="inline note-form" onsubmit={addNote} style="margin-top:14px">
		<input bind:value={note} maxlength="2000" placeholder="Add a note — it lands in the feed" aria-label="Note" />
		<button class="btn" type="submit" disabled={busyNote || !note.trim()}>{busyNote ? 'Adding…' : 'Add note'}</button>
	</form>
	{#if error}<p class="notice error" role="alert" style="margin-top:10px">{error}</p>{/if}
</section>
