<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAnchorAttributes, HTMLButtonAttributes } from 'svelte/elements';
	import { cn } from '$lib/cn';

	// The button recipe: inline-flex, h-9, text-sm font-medium, 150ms colour transitions.
	// `default` is the ink — black with white words. `outline` and `ghost` are the quiet ones;
	// `destructive-outline` is red words on an outline, for Reject beside a solid Approve.

	type Variant = 'default' | 'outline' | 'ghost' | 'destructive' | 'destructive-outline' | 'link';
	type Size = 'sm' | 'default' | 'lg' | 'icon';

	interface Props extends HTMLButtonAttributes {
		variant?: Variant;
		size?: Size;
		class?: string | null;
		/** An anchor that wears the button — for actions that navigate. */
		href?: string;
		children?: Snippet;
	}

	let {
		variant = 'default',
		size = 'default',
		class: klass = '',
		href,
		type = 'button',
		children,
		...rest
	}: Props = $props();

	const cls = $derived(cn('ui-btn', `ui-btn-${variant}`, size !== 'default' && `ui-btn-${size}`, klass));
</script>

{#if href}
	<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- the caller owns the href and resolves its own routes -->
	<a {href} class={cls} {...rest as HTMLAnchorAttributes}>{@render children?.()}</a>
{:else}
	<button {type} class={cls} {...rest}>{@render children?.()}</button>
{/if}
