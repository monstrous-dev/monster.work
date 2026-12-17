<script lang="ts">
	import { recapSentence, recapSectionSentence } from '$lib/prose';
	import { fmtDuration } from '$lib/client/format';
	import { outcomeFor } from '$lib/client/next-action';
	import WalkJourney from '$lib/components/WalkJourney.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Card from '$lib/components/ui/Card.svelte';
	import type { WorkItemDetail } from '$lib/types';

	// The failure is the figure (gauntlet r1, D) — and it reads as a verdict, top to bottom, in a
	// handful of lines: which run and how long it ran (the mono meta row), the cause (the one
	// sentence), what the run got to before it stopped (the recap's own one-liner), the recap's
	// suggested continuation, and Retry as the one primary. The full recap stays FOLDED on a
	// failure — this card is the summary, the recap below is the evidence. A timeout keeps its
	// ceiling note and the run's own words, and then skips the recap line (the words are already
	// the detail); the status chip is said once, in the title's meta row, never again here.
	let {
		item,
		starting,
		onrun
	}: { item: WorkItemDetail; starting: boolean; onrun: () => void } = $props();

	const outcome = $derived(outcomeFor(item));
	// The anchor facts: which run failed and how long it ran before it stopped.
	const meta = $derived.by(() => {
		const r = item.latestRun;
		if (!r) return null;
		const d = fmtDuration(r.startedAt, r.finishedAt);
		return d && d !== '—' ? `run #${r.id} · ${d}` : `run #${r.id}`;
	});
	// What the run got to (the recap's own one-liner) — one line, dropped when the card already
	// carries the run's words (a timeout's detail) or when it would repeat the cause verbatim.
	const impact = $derived.by(() => {
		if (!outcome || outcome.detail) return null;
		const s = recapSentence(item.recap);
		return s && s !== outcome.text ? s : null;
	});
	// The recap's suggested continuation, one line — the "what are the best steps" answer.
	const next = $derived(recapSectionSentence(item.recap, /^Next step\b/i));
</script>

{#if outcome}
	<Card class="outcome" kicker="Outcome" aria-label="Outcome">
		{#if meta}<p class="outcome-meta ui-mono">{meta}</p>{/if}
		<p class="outcome-text">{outcome.text}</p>
		{#if item.latestRun?.receipt?.nodes?.length}
			<WalkJourney nodes={item.latestRun.receipt.nodes} />
		{/if}
		{#if outcome.ceiling}
			<p class="muted outcome-note">A retry runs under the same ceiling.</p>
		{/if}
		{#if outcome.detail}
			<p class="muted outcome-note">{outcome.detail}</p>
		{/if}
		{#if impact}
			<p class="muted outcome-note">{impact}</p>
		{/if}
		{#if next}
			<p class="outcome-next"><span class="outcome-next-kicker">Next</span>{next}</p>
		{/if}
		<div class="inline outcome-actions">
			<Button type="button" onclick={onrun} disabled={starting}>{starting ? 'Starting…' : 'Retry run'}</Button>
		</div>
	</Card>
{/if}
