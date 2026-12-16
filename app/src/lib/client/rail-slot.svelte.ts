import type { Snippet } from 'svelte';

// ——— the right sidebar's content slot ———
// The shell (+layout.svelte) owns the sidebar column: the <aside class="rail-col">, its collapse
// toggle and the reopen handle. What goes INSIDE the column belongs to the page whose sidebar it
// is: the page mounts <PageRail label="…">…</PageRail> and its children snippet lands here, so
// the layout can render it without knowing the page. Null = no sidebar content registered.

export interface RailSlot {
	/** The sidebar's accessible name (aria-label of the column). */
	label: string;
	content: Snippet<[]> | null;
}

export const railSlot = $state<RailSlot>({ label: 'Sidebar', content: null });
