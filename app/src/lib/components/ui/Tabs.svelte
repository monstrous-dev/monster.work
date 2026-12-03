<script module lang="ts">
	// One tab of the bar: its value, its label, and — optionally — a count and an unread dot.
	export interface TabItem<V> {
		value: V;
		label: string;
		/** A count after the label, in mono tabular numerals. */
		count?: number;
		/** Draws the unread dot. */
		unread?: number;
		/** `tab-<value>` unless given — the panel's aria-labelledby points here. */
		id?: string;
	}
</script>

<script lang="ts" generics="T extends string">
	import { cn } from '$lib/cn';

	// The tabs recipe: a grey group (`bg-accent`, p-1, h-10); the active tab lifts back onto the
	// background. The tabs are buttons that report through `onselect` — where they navigate is the
	// page's business, not the component's.

	interface Props {
		items: ReadonlyArray<TabItem<T>>;
		value: T;
		onselect?: (value: T) => void;
		/** The tablist's accessible name. */
		label?: string;
		/** The panel every tab controls. */
		controls?: string;
		class?: string | null;
	}

	let { items, value, onselect, label, controls, class: klass = '' }: Props = $props();
</script>

<div class={cn('ui-tabs', klass)} role="tablist" aria-label={label}>
	{#each items as item (item.value)}
		<button
			id={item.id ?? `tab-${item.value}`}
			class="ui-tab"
			class:ui-tab-active={item.value === value}
			type="button"
			role="tab"
			aria-selected={item.value === value}
			aria-controls={controls}
			onclick={() => onselect?.(item.value)}
		>
			{item.label}
			{#if item.count !== undefined}<span class="ui-tab-count">{item.count}</span>{/if}
			{#if item.unread}
				<span class="ui-tab-dot" title="{item.unread} unread" aria-label="{item.unread} unread"></span>
			{/if}
		</button>
	{/each}
</div>
