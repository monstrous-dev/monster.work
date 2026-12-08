<script lang="ts">
	import type { Snippet } from 'svelte';

	// The accordion recipe: the card's own shell with a summary that stands alone when folded.
	// Collapsed it is the header row at the compact card's padding (12px around a 24px kicker row —
	// the same 48px a header-only card is); expanded it is exactly that card, body and all.
	// Native <details>: one marker of state, keyboard and screen-reader behaviour for free.

	interface Props {
		/** The section label: uppercase mono, the card kicker's idiom. */
		kicker: string;
		/** A 13px glyph before the label — the card header's icon slot. */
		icon?: Snippet;
		/** Whether the body shows; bindable so a caller can hold the state. */
		open?: boolean;
		children: Snippet;
	}

	let { kicker, icon, open = $bindable(false), children }: Props = $props();
</script>

<details class="ui-accordion" bind:open={open}>
	<summary class="ui-accordion-head">
		<span class="ui-accordion-kicker">
			{#if icon}{@render icon()}{/if}
			{kicker}
		</span>
		<svg
			class="ui-accordion-chev"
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
	<div class="ui-accordion-body">
		{@render children?.()}
	</div>
</details>
