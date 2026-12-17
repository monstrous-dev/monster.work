<script lang="ts">
	import { cleanProse, workerReportFrom } from '$lib/prose';
	import WalkJourney from '$lib/components/WalkJourney.svelte';
	import { resolve } from '$app/paths';
import Card from '$lib/components/ui/Card.svelte';
	import type { PiRunNodeOutcome, WorkItemDetail } from '$lib/types';

	// The done verdict: the same anatomy as the failed OutcomeCard (kicker → the one sentence →
	// evidence), ok-toned, with the walk's journey chips. The summary is the run's own words.
	let { item }: { item: WorkItemDetail } = $props();

	const run = $derived(item.latestRun);
	const receipt = $derived((run?.receipt ?? {}) as { summary?: string; nodes?: PiRunNodeOutcome[] });
	// The park's summary wrapped the worker's report ("…paused until you decide. Worker's report:
	// …") — on a DONE card that wrapper is stale; lead with the worker's own report.
	const summary = $derived.by(() => {
		const raw = workerReportFrom(receipt.summary ?? run?.summary) ?? (receipt.summary ?? run?.summary) ?? '';
		return cleanProse(raw.replace(/^#+\s*/gm, '').replace(/\*\*/g, '').trim()) ?? 'The walk finished — the receipt has the details.';
	});
	const loops = $derived.by(() => (receipt.nodes ?? []).reduce((max, n) => Math.max(max, n.loops ?? 0), 0));
</script>

<Card kicker="Delivered" tone="ok" aria-label="Delivered">
	<p class="done-head">{summary}</p>
	<WalkJourney nodes={receipt.nodes ?? []} {loops} />
	{#if item.deliveryLevel !== 'leave-local'}
		<p class="muted done-note">Delivery {item.deliveryLevel} was applied at the delivery gate.</p>
	{/if}
	<a class="done-report-link" href={resolve(`/session/${item.publicId}`)}>full report →</a>
</Card>

<style>
	.done-head {
		margin: 0;
		font: 14px/21px var(--font-sans);
		color: hsl(var(--foreground));
		max-width: 72ch;
	}
	.done-note {
		margin: 6px 0 0;
		font-size: 13px;
	}
	.done-report-link {
		font-size: 12px;
		color: hsl(var(--muted-foreground));
		text-decoration: underline;
		text-underline-offset: 2px;
	}
	.done-report-link:hover {
		color: hsl(var(--foreground));
	}
</style>
