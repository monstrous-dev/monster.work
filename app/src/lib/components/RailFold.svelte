<script lang="ts">
	import type { Snippet } from 'svelte';

	// The rail's accordion (2026-12-08): the reference's card, minimized. Collapsed it is just the
	// header row — the icon, the kicker, a chevron; expanded it is exactly the card it replaced
	// (same shell, same padding, same content). Native <details>: one marker of state, keyboard
	// and screen-reader behaviour for free.

	let {
		kicker,
		icon,
		open = false,
		children
	}: {
		kicker: string;
		/** The 13px glyph before the label — the same one the card header carried. */
		icon?: Snippet;
		open?: boolean;
		children: Snippet;
	} = $props();
</script>

<details class="rail-fold" bind:open>
	<summary class="rail-fold-head">
		<span class="rail-fold-kicker">
			{#if icon}{@render icon()}{/if}
			{kicker}
		</span>
		<svg
			class="rail-fold-chev"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="1.75"
			stroke-linecap="round"
			stroke-linejoin="round"
			aria-hidden="true"
		>
			<path d="m6 9 6 6 6-6" />
		</svg>
	</summary>
	<div class="rail-fold-body">
		{@render children()}
	</div>
</details>

<style>
	.rail-fold {
		border: 1px solid hsl(var(--border));
		border-radius: var(--radius);
		background: hsl(var(--card));
	}

	.rail-fold[open] {
		/* expanded = exactly the card it replaced */
		padding: 12px;
	}

	.rail-fold-head {
		display: flex;
		align-items: center;
		gap: 6px;
		min-height: 24px;
		padding: 0;
		cursor: pointer;
		list-style: none;
		color: hsl(var(--muted-foreground));
	}

	.rail-fold[open] .rail-fold-head {
		padding-bottom: 8px;
	}

	.rail-fold-head::-webkit-details-marker {
		display: none;
	}

	.rail-fold-head:hover {
		color: hsl(var(--foreground));
	}

	.rail-fold-head:focus-visible {
		outline: 2px solid hsl(var(--ring));
		outline-offset: 2px;
		border-radius: var(--radius-sm);
	}

	/* the kicker row, verbatim from the card recipe: uppercase mono 11px */
	.rail-fold-kicker {
		display: flex;
		align-items: center;
		gap: 6px;
		font: 500 11px/1 var(--font-mono);
		letter-spacing: 0.06em;
		text-transform: uppercase;
	}

	.rail-fold-kicker :global(svg) {
		width: 13px;
		height: 13px;
		flex: none;
	}

	.rail-fold-chev {
		margin-left: auto;
		width: 13px;
		height: 13px;
		flex: none;
		transition: transform 0.15s ease;
	}

	.rail-fold[open] .rail-fold-chev {
		transform: rotate(180deg);
	}

	.rail-fold-body {
		min-width: 0;
	}
</style>
