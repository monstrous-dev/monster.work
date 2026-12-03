<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLInputAttributes } from 'svelte/elements';
	import { cn } from '$lib/cn';

	// The switch recipe: a 36×20 track in the input colour that turns to ink when on, the thumb
	// crossing 16px. A native checkbox underneath, so `bind:checked`, keyboard and forms work as
	// they always did; the wrapping label names it.

	interface Props extends HTMLInputAttributes {
		class?: string | null;
		checked?: boolean;
		label?: string;
		description?: string;
		children?: Snippet;
	}

	let { class: klass = '', checked = $bindable(false), label, description, children, ...rest }: Props = $props();

	const text = $derived(Boolean(label || description || children));
</script>

<label class={cn('ui-switch', klass)}>
	<input type="checkbox" role="switch" bind:checked {...rest} />
	<span class="ui-switch-track" aria-hidden="true"><span class="ui-switch-thumb"></span></span>
	{#if text}
		<span>
			{#if label}<span class="ui-switch-label">{label}</span>{/if}
			{#if description}<span class="ui-switch-desc">{description}</span>{/if}
			{@render children?.()}
		</span>
	{/if}
</label>
