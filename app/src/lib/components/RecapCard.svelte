<script lang="ts">
	import { renderLite, withoutSection } from '$lib/client/markdown';

	// Hamster notes (ADR-0014): the structured recap every settled run writes onto its item, in
	// the pi extension's template. Collapsed by default — it is the log, not the headline. The
	// stored text keeps all four sections; the card drops "Source prompt" (the SPEC card is right
	// there — gauntlet r4, C1) and clamps every Shorthand bullet to one line: the full words in
	// its title, a click or Enter unfolds it in place (C3). The summary wears the card kicker
	// recipe, the chevron after the label (C4).
	let { recap, open = false }: { recap: string; open?: boolean } = $props();

	const shown = $derived(withoutSection(recap, 'Source prompt'));
	let bodyEl = $state<HTMLElement | null>(null);

	// Every bullet: the full words in its title, a tab stop only where something unfolds.
	$effect(() => {
		void shown;
		for (const li of bodyEl?.querySelectorAll<HTMLElement>('li') ?? []) {
			li.title = li.textContent?.trim() ?? '';
			li.tabIndex = 0;
			if (!li.hasAttribute('aria-expanded')) li.setAttribute('aria-expanded', 'false');
		}
	});

	function toggle(li: HTMLElement) {
		const isOpen = li.classList.toggle('is-open');
		li.setAttribute('aria-expanded', String(isOpen));
	}

	function click(e: MouseEvent) {
		const li = (e.target as HTMLElement).closest<HTMLElement>('li');
		if (li) toggle(li);
	}

	function keys(e: KeyboardEvent) {
		if (e.key !== 'Enter' && e.key !== ' ') return;
		const li = (e.target as HTMLElement).closest<HTMLElement>('li');
		if (!li) return;
		e.preventDefault();
		toggle(li);
	}
</script>

<details class="recap card card-pad" {open}>
	<summary>Recap</summary>
	<!-- svelte-ignore a11y_no_static_element_interactions (delegated: each bullet is its own focusable control) -->
	<div class="msg-body lite recap-body" bind:this={bodyEl} onclick={click} onkeydown={keys}>
		<!-- eslint-disable-next-line svelte/no-at-html-tags -- markdown-lite: escaped first, then a small safe grammar -->
		{@html renderLite(shown, '')}
	</div>
</details>
