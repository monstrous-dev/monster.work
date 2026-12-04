<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '$lib/cn';
	import Mark from './Mark.svelte';
	import type { Tone } from './tones';

	// The alert recipe: a bordered line on the card surface, 13px. `ok` and `warn` are said by their
	// mark alone — a check, an amber dot — on the same neutral surface; `destructive` is the one that
	// speaks in red.

	type Variant = 'default' | 'ok' | 'warn' | 'destructive';

	const MARK: Record<Variant, Tone | null> = { default: null, ok: 'ok', warn: 'warn', destructive: 'danger' };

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
	{#if MARK[variant]}<Mark tone={MARK[variant]} />{/if}
	<div class="ui-alert-body">{@render children?.()}</div>
</div>
