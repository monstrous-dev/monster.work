<script lang="ts" generics="T extends string">
	import type { HTMLTextareaAttributes } from 'svelte/elements';
	import { cn } from '$lib/cn';

	// The textarea recipe: the input, multi-line. `bare` drops its own border — for a composer whose
	// surrounding card is the border. `autoGrow` makes it follow its content (capped at `maxHeight`
	// px or `maxRows` lines — whichever is set — then it scrolls) instead of showing a native resize
	// handle. Scrollbars only ever appear past the cap: an empty or short input is scrollbar-free.
	// `bind:ref` is the element, when a caller focuses it.

	interface Props extends HTMLTextareaAttributes {
		class?: string | null;
		value?: T;
		variant?: 'default' | 'bare';
		/** Grow with the content instead of resizing by handle. */
		autoGrow?: boolean;
		/** The ceiling of the growth, in px. */
		maxHeight?: number;
		/** The ceiling of the growth, in content lines (beats maxHeight when both are set). */
		maxRows?: number;
		ref?: HTMLTextAreaElement | null;
	}

	let {
		class: klass = '',
		value = $bindable('' as T),
		variant = 'default',
		autoGrow = false,
		maxHeight,
		maxRows,
		ref = $bindable(null),
		...rest
	}: Props = $props();

	// Measure from scratch every time the text changes: reset to auto, then take the content's
	// height capped at the ceiling; the scrollbar appears only when the cap is actually reached.
	$effect(() => {
		if (!autoGrow) return;
		void value;
		const el = ref;
		if (!el) return;
		el.style.height = 'auto';
		const lineHeight = Number.parseFloat(getComputedStyle(el).lineHeight) || 20;
		const cap = maxRows
			? lineHeight * maxRows + el.scrollHeight - el.clientHeight
			: (maxHeight ?? Number.POSITIVE_INFINITY);
		const height = Math.min(el.scrollHeight, cap);
		el.style.height = `${height}px`;
		el.style.overflowY = el.scrollHeight > height + 1 ? 'auto' : 'hidden';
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
