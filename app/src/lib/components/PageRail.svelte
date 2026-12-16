<script lang="ts">
	import type { Snippet } from 'svelte';
	import { railSlot } from '$lib/client/rail-slot.svelte';

	// The page's right-sidebar content, handed to the layout-owned sidebar column. Renders no DOM
	// of its own — its place in the page's markup does not matter; +layout.svelte draws the
	// <aside class="rail-col">, the collapse toggle and the reopen handle around this snippet.
	// The effect registers after mount (and clears on unmount, only when it still owns the slot —
	// a route change may mount the next page's rail before this cleanup runs).

	let { label = 'Sidebar', children }: { label?: string; children: Snippet } = $props();

	$effect(() => {
		railSlot.label = label;
		railSlot.content = children;
		return () => {
			if (railSlot.content === children) {
				railSlot.content = null;
				railSlot.label = 'Sidebar';
			}
		};
	});
</script>
