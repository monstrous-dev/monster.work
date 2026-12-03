<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '$lib/cn';
	import type { Tone } from './tones';

	// The alert recipe: a bordered line of 14px. `ok` and `warn` sit on the accent with nothing
	// but their dot; `destructive` is the one that speaks in red.

	type Variant = 'default' | 'ok' | 'warn' | 'destructive';

	const DOT: Record<Variant, Tone | null> = { default: null, ok: 'ok', warn: 'warn', destructive: 'danger' };

	interface Props {
		variant?: Variant;
		class?: string | null;
		role?: 'alert' | 'status';
		children?: Snippet;
		[key: string]: unknown;
	}

	let { variant = 'default', class: klass = '', role, children, ...rest }: Props = $props();
</script>

<div class={cn('ui-alert', `ui-alert-${variant}`, klass)} {role} {...rest}>
	{#if DOT[variant]}<span class="ui-dot ui-dot-{DOT[variant]}" aria-hidden="true"></span>{/if}
	<div class="ui-alert-body">{@render children?.()}</div>
</div>
