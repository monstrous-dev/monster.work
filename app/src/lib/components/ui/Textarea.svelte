<script lang="ts" generics="T extends string">
	import type { HTMLTextareaAttributes } from 'svelte/elements';
	import { cn } from '$lib/cn';

	// The textarea recipe: the input, multi-line. `bare` drops its own border — for a composer
	// whose surrounding card is the border. `bind:ref` is the element, when a caller focuses it.

	interface Props extends HTMLTextareaAttributes {
		class?: string | null;
		value?: T;
		variant?: 'default' | 'bare';
		ref?: HTMLTextAreaElement | null;
	}

	let {
		class: klass = '',
		value = $bindable('' as T),
		variant = 'default',
		ref = $bindable(null),
		...rest
	}: Props = $props();
</script>

<textarea
	bind:this={ref}
	bind:value
	class={cn('ui-textarea', variant === 'bare' && 'ui-textarea-bare', klass)}
	{...rest}></textarea>
