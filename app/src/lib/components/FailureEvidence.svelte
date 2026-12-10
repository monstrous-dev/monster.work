<script lang="ts">
	import { apiUrl } from '$lib/client/api';
	import { failureEvidence } from '$lib/client/format';
	import type { RunSummary } from '$lib/types';

	// A failed run's evidence, in full (the /runs ledger's AC): the receipt's outcome, code and
	// retryable, the diagnostic, the COMPLETE summary text — never cut mid-stack — and the link to
	// the zsresult artifact on disk, the file a person used to open by hand. Rendered under a failed
	// run's row (/runs) and on the outcome card (the item's chat panel).

	let { run }: { run: Pick<RunSummary, 'id' | 'receipt' | 'artifactPath'> } = $props();

	const ev = $derived(failureEvidence(run.receipt));
	/** The receipt's verdict fields as one mono line; each present only when the receipt said it. */
	const fields = $derived.by(() => {
		const f: string[] = [];
		if (ev?.outcome) f.push(`outcome ${ev.outcome}`);
		if (ev?.code) f.push(`code ${ev.code}`);
		if (ev?.retryable !== null && ev?.retryable !== undefined) f.push(`retryable ${ev.retryable ? 'yes' : 'no'}`);
		return f;
	});
</script>

{#if ev}
	<div class="evidence">
		{#if fields.length || ev.diagnostic}
			<p class="evidence-fields mono">
				{#if fields.length}{fields.join(' · ')}{/if}
				{#if ev.diagnostic}<span class="muted">diagnostic</span> {ev.diagnostic}{/if}
			</p>
		{/if}
		{#if ev.summary}
			<pre class="evidence-text">{ev.summary}</pre>
		{/if}
		{#if ev.error}
			<pre class="evidence-text is-error">{ev.error}</pre>
		{/if}
		{#if run.artifactPath}
			{@const artifactHref = apiUrl(`/api/runs/${run.id}/receipt`)}
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- an api route, not an app route -->
			<a class="evidence-artifact mono" href={artifactHref} title="Open the receipt artifact zeroshot wrote">
				{run.artifactPath}
			</a>
		{/if}
	</div>
{/if}

<style>
	.evidence {
		margin-top: 6px;
		display: grid;
		gap: 6px;
		min-width: 0;
	}
	.evidence-fields {
		margin: 0;
		font-size: 12px;
		color: hsl(var(--muted-foreground));
		display: flex;
		flex-wrap: wrap;
		gap: 4px 10px;
	}
	/* The full failure text: every character, wrapped to the container, scroll-capped so a
	   monster stack trace cannot take the whole ledger — the text itself is complete. */
	.evidence-text {
		margin: 0;
		font-family: var(--font-mono);
		font-size: 12px;
		line-height: 1.45;
		white-space: pre-wrap;
		word-break: break-word;
		max-height: 16em;
		overflow-y: auto;
		color: hsl(var(--foreground));
		background: hsl(var(--muted) / 0.4);
		border: 1px solid hsl(var(--border));
		border-radius: 6px;
		padding: 6px 8px;
	}
	.evidence-text.is-error {
		color: hsl(var(--destructive));
		border-color: hsl(var(--destructive) / 0.4);
	}
	.evidence-artifact {
		font-size: 12px;
		color: hsl(var(--muted-foreground));
		text-decoration: underline;
		text-underline-offset: 2px;
		overflow-wrap: anywhere;
	}
	.evidence-artifact:hover {
		color: hsl(var(--foreground));
	}
</style>
