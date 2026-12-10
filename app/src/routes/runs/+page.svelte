<script lang="ts">
	import { resolve } from '$app/paths';
	import { fmtDuration, profileLabel, statusLabel, timeAgo, usageCell } from '$lib/client/format';
	import type { RunLedgerEntry, RunStatus } from '$lib/types';
	import Alert from '$lib/components/ui/Alert.svelte';
	import Badge from '$lib/components/ui/Badge.svelte';
	import FailureEvidence from '$lib/components/FailureEvidence.svelte';
	import Table from '$lib/components/ui/Table.svelte';

	// The runs ledger (chief parity): every run of every visible work item — verdicts, durations
	// and why a run stopped. Status chips filter the table client-side; the counts sit on the chips.

	let { data }: { data: { runs: RunLedgerEntry[]; error: string | null } } = $props();

	let filter = $state<'all' | RunStatus | 'queued'>('all');

	const CHIPS = [
		{ key: 'all', label: 'all' },
		{ key: 'running', label: 'running' },
		{ key: 'queued', label: 'queued' },
		{ key: 'done', label: 'passed' },
		{ key: 'review', label: 'in review' },
		{ key: 'failed', label: 'failed' }
	] as const;

	const counts = $derived.by(() => {
		const c: Record<string, number> = { all: data.runs.length, running: 0, queued: 0, done: 0, review: 0, failed: 0 };
		for (const r of data.runs) c[r.status] = (c[r.status] ?? 0) + 1;
		return c;
	});

	const rows = $derived(filter === 'all' ? data.runs : data.runs.filter((r) => r.status === filter));

	const statusTone = (status: RunStatus): 'ok' | 'warn' | 'danger' | 'neutral' =>
		status === 'done' ? 'ok' : status === 'failed' ? 'danger' : status === 'review' ? 'warn' : 'neutral';

	/**
	 * The reason a human reads: the first line, the leading "Error: " gone, capped at ~90 chars —
	 * the raw receipt string stays in the title attribute and on the item's page (progressive
	 * disclosure: one glanceable line here, the whole truth one click away).
	 */
	const reasonLine = (reason: string | null): string | null => {
		if (!reason) return null;
		const first = reason
			.split(/\r?\n/)[0]
			.replace(/^Error:\s*/i, '')
			.trim();
		return first.length > 90 ? `${first.slice(0, 89)}…` : first;
	};
</script>

<svelte:head>
	<title>Runs · monster.work</title>
</svelte:head>

<div class="page">
	<header class="page-head">
		<span class="kicker">Ledger</span>
		<h1 class="page-title">Runs</h1>
		<div class="page-sub">
			<span> Every run of every work item — verdicts, durations and why a run stopped — recorded append-only. </span>
		</div>
	</header>

	{#if data.error}
		<Alert variant="destructive" role="alert">{data.error}</Alert>
	{/if}

	<div class="chip-row" role="group" aria-label="Filter runs by status">
		{#each CHIPS as chip (chip.key)}
			<button
				class="run-chip"
				class:is-active={filter === chip.key}
				type="button"
				aria-pressed={filter === chip.key}
				onclick={() => (filter = chip.key)}
			>
				{chip.label} <span class="ui-num">{counts[chip.key] ?? 0}</span>
			</button>
		{/each}
	</div>

	{#if rows.length === 0}
		<div class="page-sub">
			<span>
				{data.runs.length === 0
					? 'No runs yet — queue a work item and the processor (or you) starts one.'
					: 'No runs match this filter.'}
			</span>
		</div>
	{:else}
		<Table
			columns={['Run', 'Work item', 'Type', 'Status', 'Started', 'Finished', 'Duration', 'Tokens', 'Reason']}
			caption="Every run across every work item"
		>
			{#each rows as r (r.id)}
				<tr>
					<td class="ui-num">#{r.id}</td>
					<td>
						<a href={resolve(`/work/${r.itemPublicId}`)}>{r.itemTitle}</a>
					</td>
					<td>{profileLabel(r.profile)}</td>
					<td>
						<!-- the ledger's word for a finished run is PASSED — the same word the filter above uses;
     never "done" in a row and "passed" on the chips (verdict vocabulary, grouping audit) -->
						<Badge variant="tag" tone={statusTone(r.status)}>
							{r.status === 'done' ? 'passed' : statusLabel(r.status)}
						</Badge>
					</td>
					<td>{timeAgo(r.startedAt)}</td>
					<td>{r.finishedAt ? timeAgo(r.finishedAt) : '—'}</td>
					<td>{r.durationMs !== null ? fmtDuration(r.startedAt, r.finishedAt) : '…'}</td>
					<td
						class="ui-num"
						title={r.usage
							? `input ${r.usage.inputTokens} · output ${r.usage.outputTokens} · cost $${r.usage.totalCostUsd} (${r.usage.source})`
							: undefined}
					>
						{usageCell(r.usage) ?? '—'}
					</td>
					<td class="run-reason" title={r.reason ?? ''}>{reasonLine(r.reason)}</td>
				</tr>
				{#if r.status === 'failed' && r.receipt}
					<!-- The failure evidence in full (the /runs AC): the receipt's outcome, code and
						retryable, the diagnostic, the COMPLETE summary text and the artifact link —
						the truth the one-line reason above can only point at. -->
					<tr class="run-fail-detail">
						<td colspan="9">
							<FailureEvidence run={r} />
						</td>
					</tr>
				{/if}
			{/each}
		</Table>
	{/if}
</div>
