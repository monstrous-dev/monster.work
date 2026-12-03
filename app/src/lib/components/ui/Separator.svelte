<script lang="ts">
	import { cn } from '$lib/cn';

	// The separator recipe: a 1px rule in the border colour — full width, or full height when vertical.

	interface Props {
		orientation?: 'horizontal' | 'vertical';
		class?: string | null;
		[key: string]: unknown;
	}

	let { orientation = 'horizontal', class: klass = '', ...rest }: Props = $props();
</script>

<div
	class={cn('ui-sep', orientation === 'vertical' && 'ui-sep-v', klass)}
	role="separator"
	aria-orientation={orientation}
	{...rest}
></div>
