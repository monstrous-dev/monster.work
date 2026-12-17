<script lang="ts">
	import Badge from '$lib/components/ui/Badge.svelte';
	import type { PiRunNodeOutcome } from '$lib/types';

	// The walk's journey: per-node final verdicts in walk sequence (deduped by key — the last
	// occurrence is the outcome that routed), plus the repair-loop count when the walk cycled.
	// The same evidence anatomy the approval gate pins (te9 spec: work-item-approval-gate) —
	// shared so every state shows the walk the same way.
	let { nodes = [], loops = 0 }: { nodes?: PiRunNodeOutcome[]; loops?: number } = $props();

	const chips = $derived.by(() => {
		const final = new Map<string, PiRunNodeOutcome>();
		for (const n of nodes) final.set(n.key, n);
		return [...final.values()];
	});

	const mark = (n: PiRunNodeOutcome): string => {
		if (n.kind === 'script') return n.exitCode === 0 ? 'exit 0' : `exit ${n.exitCode ?? '—'}`;
		if (n.verdict === 'PASS') return 'PASS';
		if (n.verdict === 'REJECT') return 'REJECT';
		return n.verdict || 'done';
	};
	const ok = (n: PiRunNodeOutcome): boolean => n.label === 'pass' || n.verdict === 'PASS' || (n.kind === 'script' && n.exitCode === 0);
</script>

{#if chips.length > 0}
	<div class="walk-journey" role="list" aria-label="Walk outcomes">
		{#each chips as n (n.key)}
			<span class="walk-journey-chip" role="listitem">
				<span class="mono walk-journey-key">{n.key}</span>
				<Badge variant="tag" tone={ok(n) ? 'ok' : 'danger'}>{mark(n)}</Badge>
			</span>
		{/each}
		{#if loops > 0}
			<span class="muted walk-journey-note">{loops} repair {loops === 1 ? 'loop' : 'loops'}</span>
		{/if}
	</div>
{/if}

<style>
	.walk-journey {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 6px;
		margin: 0;
	}
	.walk-journey-chip {
		display: inline-flex;
		align-items: baseline;
		gap: 6px;
	}
	.walk-journey-key {
		font-size: 12px;
		color: hsl(var(--muted-foreground));
	}
	.walk-journey-note {
		font-size: 12px;
		margin-left: auto;
	}
</style>
