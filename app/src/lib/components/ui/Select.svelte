<script lang="ts" generics="T extends string">
	import type { Snippet } from 'svelte';
	import type { HTMLSelectAttributes } from 'svelte/elements';
	import { cn } from '$lib/cn';

	// The select recipe: the input's h-9 box with a chevron — a native select underneath, so
	// keyboard, mobile pickers and `bind:value` all behave exactly as they did.

	interface Props extends HTMLSelectAttributes {
		class?: string | null;
		value?: T;
		children?: Snippet;
	}

	let { class: klass = '', value = $bindable('' as T), children, ...rest }: Props = $props();
</script>

<select bind:value class={cn('ui-select', klass)} {...rest}>{@render children?.()}</select>
