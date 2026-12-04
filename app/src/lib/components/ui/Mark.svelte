<script lang="ts">
	import type { Tone } from './tones';

	// The one status mark in the app. Most tones draw nothing: a status is a square tag chip whose
	// words say it. The zinc discipline: the only colours are `warn` — an amber dot, reserved for the
	// status `review` — and `danger`, a red dot, reserved for `failed`. `attention` (a check that needs
	// a look, a processor that is off) is a zinc "!" glyph, never amber. `active` (a tool call in flight,
	// a live run) is the ink, pulsing. `ok` is never a green dot: a small check in the muted colour.

	let { tone = null }: { tone?: Tone | null } = $props();
</script>

{#if tone === 'ok'}
	<svg
		class="ui-mark"
		width="12"
		height="12"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		stroke-width="2.6"
		stroke-linecap="round"
		stroke-linejoin="round"
		aria-hidden="true"
	>
		<path d="M20 6 9 17l-5-5" />
	</svg>
{:else if tone === 'attention'}
	<span class="ui-attn" aria-hidden="true">!</span>
{:else if tone === 'warn' || tone === 'danger' || tone === 'active'}
	<span class="ui-dot ui-dot-{tone}" aria-hidden="true"></span>
{/if}
