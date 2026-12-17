<script lang="ts">
	import Alert from '$lib/components/ui/Alert.svelte';
	import Button from '$lib/components/ui/Button.svelte';

	// A page's load failed because the local server didn't answer. The old strip was a dead end:
	// "Lost the local server: Failed to fetch" told the person nothing to do next (2026-12-17,
	// the corrupt-build outage — the board sat at zeros under a red line). This strip says what
	// the server IS, and carries the two ways out: re-ask the page (its own refresh), and the
	// launcher's start — monster://launch probes healthz, starts the server detached when it is
	// down, and lands back in this app (the same action the pairing gate offers before pairing).
	let { onretry }: { onretry?: () => void } = $props();

	function start() {
		window.location.href = 'monster://launch/hosted';
	}
</script>

<Alert variant="destructive" role="alert">
	<span class="server-lost-text">
		Lost the local server — your board lives on this machine's monster.work server, and it didn't answer.
	</span>
	<span class="server-lost-actions">
		{#if onretry}
			<Button variant="outline" size="sm" type="button" onclick={onretry}>Retry now</Button>
		{/if}
		<Button variant="outline" size="sm" type="button" onclick={start}>Start monster.work</Button>
	</span>
</Alert>

<style>
	.server-lost-text {
		flex: 1;
		min-width: 0;
	}
	.server-lost-actions {
		display: inline-flex;
		flex: none;
		gap: 8px;
		margin-left: auto;
	}
</style>
