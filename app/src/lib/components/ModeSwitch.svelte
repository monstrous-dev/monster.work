<script lang="ts">
	import Badge from '$lib/components/ui/Badge.svelte';

	// The workbench's mode switch (spec §11.1): one canvas, two brains. Managed is the default on
	// every fresh visit — switching to direct is a deliberate act, so the control says what each
	// side does. An unread dot on the hidden side says the other brain moved while you were away.
	// The mode badge stays visible ON the canvas while direct is armed (honesty rule 6).

	let {
		mode,
		directLabel = 'Direct',
		unreadDirect = false,
		unreadManaged = false,
		onswitch
	}: {
		/** The canvas's current brain. */
		mode: 'managed' | 'direct';
		/** The direct side's label carries the project once one is chosen ("Direct · name"). */
		directLabel?: string;
		unreadDirect?: boolean;
		unreadManaged?: boolean;
		onswitch: (mode: 'managed' | 'direct') => void;
	} = $props();
</script>

<div class="mode-switch" role="tablist" aria-label="Work mode">
	<button
		class="mode-side"
		type="button"
		role="tab"
		aria-selected={mode === 'managed'}
		class:is-active={mode === 'managed'}
		onclick={() => onswitch('managed')}
	>
		Managed
		{#if unreadManaged}<span class="mode-unread" aria-label="new activity in managed"></span>{/if}
	</button>
	<button
		class="mode-side"
		type="button"
		role="tab"
		aria-selected={mode === 'direct'}
		class:is-active={mode === 'direct'}
		onclick={() => onswitch('direct')}
	>
		{directLabel}
		{#if unreadDirect}<span class="mode-unread" aria-label="new activity in direct"></span>{/if}
	</button>
	{#if mode === 'direct'}
		<Badge variant="tag" class="mode-badge">direct session</Badge>
	{/if}
</div>

<style>
	.mode-switch {
		display: inline-flex;
		align-items: center;
		gap: 2px;
		padding: 2px;
		border: 1px solid hsl(var(--border));
		border-radius: 999px;
		background: hsl(var(--muted) / 0.4);
	}
	.mode-side {
		position: relative;
		display: inline-flex;
		align-items: center;
		gap: 6px;
		border: 0;
		background: transparent;
		border-radius: 999px;
		padding: 5px 14px;
		font-size: 12.5px;
		color: hsl(var(--muted-foreground));
		cursor: pointer;
	}
	.mode-side:hover {
		color: hsl(var(--foreground));
	}
	.mode-side.is-active {
		background: hsl(var(--primary));
		color: hsl(var(--primary-foreground));
	}
	.mode-unread {
		width: 6px;
		height: 6px;
		border-radius: 999px;
		background: currentColor;
	}
</style>
