<script lang="ts">
	import { cn } from '$lib/cn';

	// The spinner recipe: a 16px ring, two border widths in muted with its top in the ink.
	// `dots` is the loading ellipsis — three dots that bounce in turn — for a busy button's label.

	interface Props {
		variant?: 'ring' | 'dots';
		/** What assistive tech announces. */
		label?: string;
		class?: string | null;
		[key: string]: unknown;
	}

	let { variant = 'ring', label = 'Loading', class: klass = '', ...rest }: Props = $props();
</script>

<span
	class={cn('ui-spinner', variant === 'dots' && 'ui-spinner-dots', klass)}
	role="status"
	aria-label={label}
	{...rest}
>
	{#if variant === 'dots'}<i></i><i></i><i></i>{/if}
</span>
