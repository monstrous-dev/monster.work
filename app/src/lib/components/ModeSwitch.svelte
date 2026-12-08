<script lang="ts">
	// The segmented mode switch (the workbench spec §11.1), built on the design system's
	// `.ui-segment` recipe. Managed boots every time; the unread dot rides inside a side —
	// the mailbox pattern. No badge, no extra label: the canvas itself says which brain it is.

	let {
		mode,
		unreadDirect = false,
		unreadManaged = false,
		onswitch
	}: {
		/** The canvas's current brain. */
		mode: 'managed' | 'direct';
		unreadDirect?: boolean;
		unreadManaged?: boolean;
		onswitch: (mode: 'managed' | 'direct') => void;
	} = $props();
</script>

<div class="ui-segment" role="tablist" aria-label="Work mode">
	<button
		class="ui-segment-side"
		type="button"
		role="tab"
		aria-selected={mode === 'managed'}
		class:is-active={mode === 'managed'}
		onclick={() => onswitch('managed')}
	>
		Managed
		{#if unreadManaged}<span class="ui-segment-unread" aria-label="new activity in managed"></span>{/if}
	</button>
	<button
		class="ui-segment-side"
		type="button"
		role="tab"
		aria-selected={mode === 'direct'}
		class:is-active={mode === 'direct'}
		onclick={() => onswitch('direct')}
	>
		Direct
		{#if unreadDirect}<span class="ui-segment-unread" aria-label="new activity in direct"></span>{/if}
	</button>
</div>
