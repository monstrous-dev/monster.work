<script lang="ts">
	import { resolve } from '$app/paths';
	import { api, apiUrl } from '$lib/client/api';
	import { fmtDuration, profileLabel, statusLabel, timeAgo, usageCell } from '$lib/client/format';
	import type { RunLedgerEntry, RunStatus } from '$lib/types';
	import Alert from '$lib/components/ui/Alert.svelte';
	import Badge from '$lib/components/ui/Badge.svelte';
	import FailureEvidence from '$lib/components/FailureEvidence.svelte';
	import Table from '$lib/components/ui/Table.svelte';
	import PageRail from '$lib/components/PageRail.svelte';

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

	// ——— The accordion (2026-12-10) ———
	// The table stays one line per run, always; every detail (failure evidence, full reason,
	// worker log, receipt artifact, raw session) lives in a collapsed accordion row.
	let open = $state<Record<number, boolean>>({});
	/** Worker log tails, fetched once on first expand (run id -> tail, 'error', or null while loading). */
	let logs = $state<Record<number, { lines: string[]; truncated: boolean } | 'error' | null>>({});

	function toggle(id: number) {
		open = { ...open, [id]: !open[id] };
		if (open[id] && logs[id] === undefined) {
			logs = { ...logs, [id]: null };
			api
				.runLogs(id, 40)
				.then((t) => (logs = { ...logs, [id]: t }))
				.catch(() => (logs = { ...logs, [id]: 'error' }));
		}
	}
</script>

{#snippet workerLog(log: { lines: string[]; truncated: boolean } | 'error' | null | undefined)}
	<div class="run-detail-logs">
		<span class="run-detail-label">Worker log</span>
		{#if log === undefined || log === null}
			<span class="muted">…</span>
		{:else if log === 'error'}
			<span class="muted">No worker log for this run (it may predate the log ledger).</span>
		{:else if log.lines.length === 0}
			<span class="muted">The worker said nothing yet.</span>
		{:else}
			<pre class="run-detail-log">{log.lines.join('\n')}</pre>
			{#if log.truncated}<span class="muted">Showing the last 40 lines.</span>{/if}
		{/if}
	</div>
{/snippet}

<svelte:head>
	<title>Runs · monster.work</title>
</svelte:head>

<header class="page-head">
	<h1 class="page-title">Runs</h1>
	<div class="page-sub">
		<span> Every run of every work item — verdicts, durations and why a run stopped — recorded append-only. </span>
	</div>
</header>

{#if data.error}
	<Alert variant="destructive" role="alert">{data.error}</Alert>
{/if}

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
			<tr class:is-open={open[r.id]}>
				<td class="run-cell">
					<button
						type="button"
						class="run-toggle"
						aria-expanded={open[r.id] ?? false}
						aria-label="Details of run #{r.id}"
						onclick={() => toggle(r.id)}
					>
						<svg
							viewBox="0 0 24 24"
							width="12"
							height="12"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
							stroke-linecap="round"
							stroke-linejoin="round"
							aria-hidden="true"
						>
							<path d="m9 18 6-6-6-6" />
						</svg>
						<span class="ui-num">#{r.id}</span>
					</button>
				</td>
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
			{#if open[r.id]}
				<!-- The accordion's drawer: the failure evidence in full (the /runs AC), the plain
						reason when there is no receipt, the worker log tail, the receipt artifact and
						the raw session — the truth the one-line row above only points at. -->
				<tr class="run-detail">
					<td colspan="9">
						<div class="run-detail-inner">
							{#if r.status === 'failed' && r.receipt}
								<FailureEvidence run={r} />
							{:else if r.reason}
								<pre class="run-detail-reason">{r.reason}</pre>
							{/if}
							{@render workerLog(logs[r.id])}
							<div class="run-detail-links">
								<a class="run-detail-link" href="{resolve(`/session/${r.itemPublicId}`)}?run={r.id}"> Raw session </a>
								{#if r.artifactPath && !(r.status === 'failed' && r.receipt)}
									<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- an api route -->
									<a
										class="run-detail-link mono"
										href={apiUrl(`/api/runs/${r.id}/receipt`)}
										title="Open the receipt artifact zeroshot wrote"
									>
										{r.artifactPath}
									</a>
								{/if}
							</div>
						</div>
					</td>
				</tr>
			{/if}
		{/each}
	</Table>
{/if}

<PageRail label="Filter runs">
	<div class="rail">
		<div class="rail-filter" role="group" aria-label="Filter runs by status">
			<span class="rail-filter-kicker">Status</span>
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
	</div>
</PageRail>

<style>
	.run-cell {
		white-space: nowrap;
	}
	.run-toggle {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		min-height: 24px; /* WCAG 2.5.8 minimum target */
		padding: 3px 6px;
		margin: -3px -6px;
		border: 0;
		background: none;
		color: hsl(var(--foreground));
		cursor: pointer;
		border-radius: var(--radius-sm);
	}
	.run-toggle:hover {
		background: hsl(var(--accent));
	}
	.run-toggle svg {
		transition: transform 120ms ease;
		color: hsl(var(--muted-foreground));
	}
	.run-toggle[aria-expanded='true'] svg {
		transform: rotate(90deg);
	}
	.run-detail td {
		padding: 0 8px 10px 24px;
	}
	.run-detail-inner {
		display: grid;
		gap: 10px;
		min-width: 0;
	}
	.run-detail-reason {
		margin: 0;
		font-family: var(--font-mono);
		font-size: 12px;
		line-height: 1.45;
		white-space: pre-wrap;
		word-break: break-word;
		max-height: 14em;
		overflow-y: auto;
		color: hsl(var(--foreground));
		background: hsl(var(--muted) / 0.4);
		border: 1px solid hsl(var(--border));
		border-radius: 6px;
		padding: 6px 8px;
	}
	.run-detail-logs {
		display: grid;
		gap: 4px;
		min-width: 0;
	}
	.run-detail-label {
		font-family: var(--font-mono);
		font-size: 10px;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: hsl(var(--muted-foreground));
	}
	.run-detail-log {
		margin: 0;
		font-family: var(--font-mono);
		font-size: 12px;
		line-height: 1.45;
		white-space: pre;
		overflow-x: auto;
		max-height: 14em;
		overflow-y: auto;
		background: hsl(var(--muted) / 0.4);
		border: 1px solid hsl(var(--border));
		border-radius: 6px;
		padding: 6px 8px;
	}
	.run-detail-links {
		display: flex;
		gap: 14px;
		flex-wrap: wrap;
	}
	.run-detail-link {
		font-size: 12px;
		text-decoration: underline;
		text-underline-offset: 3px;
	}
</style>
