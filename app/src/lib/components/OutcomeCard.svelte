<script lang="ts">
	import { outcomeFor } from '$lib/client/next-action';
	import Button from '$lib/components/ui/Button.svelte';
	import Card from '$lib/components/ui/Card.svelte';
	import type { WorkItemDetail } from '$lib/types';

	// The failure is the figure (gauntlet r1, D): on a failed item the one-sentence outcome sits at
	// the top of the left column, with Retry inside it as the one primary. The card wears the one
	// header recipe every card has — the mono kicker "OUTCOME" (gauntlet r4, C1/C4); the status chip
	// is said once, in the title's own meta row, never again here. The ledger below keeps the table;
	// the outcome is said here and nowhere else on the page.
	let {
		item,
		starting,
		onrun
	}: { item: WorkItemDetail; starting: boolean; onrun: () => void } = $props();

	const outcome = $derived(outcomeFor(item));
</script>

{#if outcome}
	<Card class="outcome" kicker="Outcome" aria-label="Outcome">
		<p class="outcome-text">{outcome.text}</p>
		{#if outcome.ceiling}
			<p class="muted outcome-note">A retry runs under the same ceiling.</p>
		{/if}
		{#if outcome.detail}
			<p class="muted outcome-note">{outcome.detail}</p>
		{/if}
		<div class="inline outcome-actions">
			<Button type="button" onclick={onrun} disabled={starting}>{starting ? 'Starting…' : 'Retry run'}</Button>
		</div>
	</Card>
{/if}
