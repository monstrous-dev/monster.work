<script lang="ts" generics="T extends string">
	import type { HTMLInputAttributes } from 'svelte/elements';
	import { cn } from '$lib/cn';

	// The input recipe: h-9, bordered, transparent, 14px; the border takes the ring on focus.
	// `bind:value` is the caller's text — typed as the caller's own string union — and everything
	// else lands on the element.

	interface Props extends HTMLInputAttributes {
		class?: string | null;
		value?: T;
	}

	let { class: klass = '', value = $bindable('' as T), ...rest }: Props = $props();
</script>

<input bind:value class={cn('ui-input', klass)} {...rest} />
