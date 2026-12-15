<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '$lib/cn';

	// The table recipe: full width, 14px, a grey medium head of h-12, vertical cell borders that
	// stop at the last column, a rule under every row. `columns` writes the head; without it the
	// table is head-less (key/value pairs, with a `<th scope="row">` starting each body row).

	interface Props {
		class?: string | null;
		/** Spoken, not shown. */
		caption?: string;
		/** One `<th scope="col">` per column. */
		columns?: ReadonlyArray<string>;
		children?: Snippet;
		[key: string]: unknown;
	}

	let { class: klass = '', caption, columns, children, ...rest }: Props = $props();
</script>

<div class="ui-table-scroll">
	<table class={cn('ui-table', klass)} {...rest}>
		{#if caption}<caption class="ui-sr-only">{caption}</caption>{/if}
		{#if columns}
			<thead>
				<tr>
					{#each columns as column, i (column + i)}
						<th scope="col">{column}</th>
					{/each}
				</tr>
			</thead>
		{/if}
		<tbody>
			{@render children?.()}
		</tbody>
	</table>
</div>
