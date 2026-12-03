<script lang="ts">
	import { cn } from '$lib/cn';

	// The skeleton recipe: a muted block that pulses, for the shape of what is still loading.

	interface Props {
		class?: string | null;
		[key: string]: unknown;
	}

	let { class: klass = '', ...rest }: Props = $props();
</script>

<div class={cn('ui-skeleton', klass)} aria-hidden="true" {...rest}></div>
