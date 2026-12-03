<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '$lib/cn';
	import type { BadgeVariant, Tone } from './tones';

	// The badge recipe. `tag` is the signature: a square, grey words, no border. A `tone` adds
	// the 6px status dot — the only colour a status carries in this language.

	interface Props {
		variant?: BadgeVariant;
		tone?: Tone | null;
		class?: string | null;
		children?: Snippet;
	}

	let { variant = 'default', tone = null, class: klass = '', children }: Props = $props();
</script>

<span class={cn('ui-badge', `ui-badge-${variant}`, klass)}>
	{#if tone}<span class="ui-dot ui-dot-{tone}" aria-hidden="true"></span>{/if}
	{@render children?.()}
</span>
