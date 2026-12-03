<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '$lib/cn';
	import type { Tone } from './tones';

	// The card recipe: bordered, on the background, p-6 around its parts. `kicker` is the app's
	// section label (uppercase mono), `title` its headline, `footer` a line under a rule.
	// `as` lets a form or a landmark wear the card; anything else lands on that element.

	type Tag = 'div' | 'section' | 'article' | 'aside' | 'form';

	interface Props {
		class?: string | null;
		/** The section label: uppercase mono, the idiom for what a panel is. */
		kicker?: string;
		/** A status dot beside the label. */
		tone?: Tone | null;
		title?: string | Snippet;
		description?: string;
		/** What sits at the right edge of the header — a button, usually. */
		actions?: Snippet;
		footer?: Snippet;
		/** 16px padding instead of 24px — the rail and the narrow aside cards. */
		compact?: boolean;
		/** The element to render; `form` carries its onsubmit through the rest props. */
		as?: Tag;
		children?: Snippet;
		[key: string]: unknown;
	}

	let {
		class: klass = '',
		kicker,
		tone = null,
		title,
		description,
		actions,
		footer,
		compact = false,
		as = 'div',
		children,
		...rest
	}: Props = $props();

	const cls = $derived(cn('ui-card', compact && 'ui-card-pad-sm', klass));
</script>

<svelte:element this={as} class={cls} {...rest}>
	{#if kicker || title || description || actions}
		<div class="ui-card-header">
			{#if kicker || tone}
				<div class="ui-card-kicker ui-kicker">
					{#if tone}<span class="ui-dot ui-dot-{tone}" aria-hidden="true"></span>{/if}
					{kicker}
				</div>
			{/if}
			{#if title}
				{#if typeof title === 'string'}
					<h2 class="ui-card-title">{title}</h2>
				{:else}
					<h2 class="ui-card-title">{@render title()}</h2>
				{/if}
			{/if}
			{#if description}<p class="ui-card-desc">{description}</p>{/if}
			{#if actions}<div class="ui-card-actions">{@render actions()}</div>{/if}
		</div>
	{/if}
	<div class="ui-card-content">{@render children?.()}</div>
	{#if footer}<div class="ui-card-footer">{@render footer()}</div>{/if}
</svelte:element>
