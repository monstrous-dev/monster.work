<script lang="ts">
	import { serverAddress, type ConnectionProbe } from '$lib/client/api';
	import Button from '$lib/components/ui/Button.svelte';

	// The hosted SPA's one gate (J5): until connectionState() says 'paired', this fills the whole
	// canvas INSTEAD of the rail and the page — no ledger UI is ever drawn behind it, so the hosted
	// app can never fake a working ledger. Three states, one line each above the field: the server
	// cannot be reached (and how to start it), not paired yet (and where the token lives), or a
	// refused token. The shell owns the probe; this only says it and takes the token.

	let {
		probe = null,
		pairing = false,
		onpair
	}: {
		/** The last probe; null while the first one is out (no line yet). */
		probe?: ConnectionProbe | null;
		/** True while the entered token is being tried. */
		pairing?: boolean;
		/** Tries the entered token against the server — the shell stores it only when it is accepted. */
		onpair: (token: string) => Promise<void>;
	} = $props();

	let token = $state('');

	const server = $derived(serverAddress());

	const line = $derived.by(() => {
		if (!probe) return '';
		if (probe.state === 'server-down') return "Can't reach the server";
		if (probe.detail === 'wrong-token') return 'Wrong token — try again';
		if (probe.detail === 'origin') return 'This server does not allow this app yet — set APP_ORIGIN on the server';
		return 'Not paired yet';
	});

	async function submit(e: SubmitEvent) {
		e.preventDefault();
		const value = token.trim();
		if (!value || pairing) return;
		await onpair(value);
	}
</script>

<main class="gate">
	<div class="gate-box">
		<span class="kicker">monster.work</span>
		<h1 class="gate-title">Connect to your monster.work server</h1>
		<p class="gate-lede">This app runs in your browser and talks to the server on this machine — nothing leaves it.</p>

		<p class="gate-state" class:is-bad={probe?.state === 'server-down' || probe?.detail === 'wrong-token'} role="status" aria-live="polite">
			{line}
		</p>

		<form class="gate-form" onsubmit={submit}>
			<label class="ui-field">
				<span class="ui-field-label">Pairing token</span>
				<div class="gate-row">
					<input
						class="ui-input gate-input"
						type="text"
						bind:value={token}
						autocomplete="off"
						spellcheck="false"
						placeholder="Paste the token from the server's Settings page"
					/>
					<Button type="submit" disabled={pairing || !token.trim()}>{pairing ? 'Pairing…' : 'Pair'}</Button>
				</div>
			</label>
		</form>

		<p class="gate-help">
			Get the token: open
			<a href="{server}/settings" target="_blank" rel="noreferrer">{server}/settings</a>
			on this computer → Pairing token → Copy.
		</p>
		{#if probe?.state === 'server-down'}
			<p class="gate-help">
				The server isn't running. Start it with <code>node scripts/start.mjs</code> in the app folder, or
				<a href="monster://launch">Launch monster.work</a>.
			</p>
		{/if}
	</div>
</main>
