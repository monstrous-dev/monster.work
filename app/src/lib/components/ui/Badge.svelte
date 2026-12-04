<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '$lib/cn';
	import Mark from './Mark.svelte';
	import type { BadgeVariant, Tone } from './tones';

	// The badge recipe. `tag` is the signature: a square bordered chip, grey words in mono 11px. A
	// `tone` adds its mark through Mark — nothing for neutral, a check for ok, a small desaturated
	// dot for warn and danger. `default` is the one solid chip: the ink, for a live run.

	interface Props {
		variant?: BadgeVariant;
		tone?: Tone | null;
		class?: string | null;
		children?: Snippet;
	}

	let { variant = 'default', tone = null, class: klass = '', children }: Props = $props();
</script>

<span class={cn('ui-badge', `ui-badge-${variant}`, klass)}>
	{#if tone}<Mark {tone} />{/if}
	{@render children?.()}
</span>
