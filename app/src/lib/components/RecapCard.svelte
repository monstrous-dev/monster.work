<script lang="ts">
	import { renderLite } from '$lib/client/markdown';

	// Hamster notes (ADR-0014): the structured recap every settled run writes onto its item, in
	// the pi extension's template. Collapsed by default — it is the log, not the headline.
	let { recap, open = false }: { recap: string; open?: boolean } = $props();
</script>

<details class="recap card card-pad" {open}>
	<summary><span class="recap-emoji" aria-hidden="true">🐹</span> Hamster notes</summary>
	<div class="msg-body lite recap-body">
		<!-- eslint-disable-next-line svelte/no-at-html-tags -- markdown-lite: escaped first, then a small safe grammar -->
		{@html renderLite(recap, '')}
	</div>
</details>
