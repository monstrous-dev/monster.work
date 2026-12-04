<script lang="ts" generics="T extends string">
	import type { HTMLTextareaAttributes } from 'svelte/elements';
	import { cn } from '$lib/cn';

	// The textarea recipe: the input, multi-line. `bare` drops its own border — for a composer whose
	// surrounding card is the border. `autoGrow` makes it follow its content (capped at `maxHeight`,
	// then it scrolls) instead of showing a native resize handle. `bind:ref` is the element, when a
	// caller focuses it.

	interface Props extends HTMLTextareaAttributes {
		class?: string | null;
		value?: T;
		variant?: 'default' | 'bare';
		/** Grow with the content instead of resizing by handle. */
		autoGrow?: boolean;
		/** The ceiling of the growth, in px. */
		maxHeight?: number;
		ref?: HTMLTextAreaElement | null;
	}

	let {
		class: klass = '',
		value = $bindable('' as T),
		variant = 'default',
		autoGrow = false,
		maxHeight,
		ref = $bindable(null),
		...rest
	}: Props = $props();

	// Measure from scratch every time the text changes: reset to auto, then take the content's height.
	$effect(() => {
		if (!autoGrow) return;
		void value;
		const el = ref;
		if (!el) return;
		el.style.height = 'auto';
		el.style.height = `${Math.min(el.scrollHeight, maxHeight ?? Number.POSITIVE_INFINITY)}px`;
	});
</script>

<textarea
	bind:this={ref}
	bind:value
	class={cn(
		'ui-textarea',
		variant === 'bare' && 'ui-textarea-bare',
		autoGrow && variant !== 'bare' && 'ui-textarea-grow',
		klass
	)}
	{...rest}></textarea>
