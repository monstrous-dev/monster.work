<script lang="ts">
	import { tick } from 'svelte';
	import { PROBING, serverAddress, serverUrl, type ConnectionProbe } from '$lib/client/api';
	import { settingsQuery } from '$lib/client/settings-url';
	import Button from '$lib/components/ui/Button.svelte';

	// The hosted SPA's one gate (J5): until the shell's probe says 'paired', this fills the whole
	// canvas INSTEAD of the rail and the page — no ledger UI is ever drawn behind it, so the hosted
	// app can never fake a working ledger. Calm, in one figure (gauntlet r5): a title, where the
	// server is, one line of state, one field and one primary. Help shows only as needed — nothing
	// while probing, a quiet link to the token's home once the server is up but not paired, how to
	// start the server when it is down, and what to do about a refused token. The shell owns the
	// probe; this only says it and takes the token.

	let {
		probe = PROBING,
		pairing = false,
		onpair
	}: {
		/** The latest probe; 'probing' until the first one answers. */
		probe?: ConnectionProbe;
		/** True while the entered token is being tried. */
		pairing?: boolean;
		/** Tries the entered token against the server — the shell stores it only when it is accepted. */
		onpair: (token: string) => Promise<void>;
	} = $props();

	let token = $state('');
	let input = $state<HTMLInputElement | null>(null);

	const phase = $derived(probe.state);
	/** Something is wrong (and the line says what): the server cannot be reached, or the token was refused. */
	const bad = $derived(phase === 'server-down' || probe.detail !== null);

	/** `http://127.0.0.1:5190` → `127.0.0.1:5190` — the address as a person reads it. */
	const bare = (url: string) => url.replace(/^https?:\/\//, '');
	/** The server's Settings page on its Connection tab — where the token lives. */
	const settingsHref = `${serverAddress()}/settings${settingsQuery('connection')}`;

	// Paste is the expected input: the field takes focus once the first probe has answered and the
	// gate is here to stay — and again after a refused token, with the wrong one selected so the next
	// paste replaces it. NOT at mount: the router's own first commit blurs whatever was focused
	// during boot (it removes focus before it updates the component tree), a millisecond later.
	$effect(() => {
		if (phase === 'probing') return;
		void probe.detail;
		void tick().then(() => {
			input?.focus();
			input?.select();
		});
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
		<h1 class="gate-title">Connect to your server</h1>
		<p class="gate-lede">
			monster.work runs on this computer; this app talks to it at <span class="mono">{bare(serverUrl())}</span>.
		</p>

		<!-- one live region, so every change of state is announced: what is wrong, or that the
		     browser's local-network prompt is coming and Allow is the answer -->
		<p class="gate-state" class:is-bad={bad} role="status" aria-live="polite">
			{#if phase === 'probing'}
				Looking for the server… Your browser may ask to access your local network — choose Allow.
			{:else if phase === 'server-down'}
				<!-- a denied local-network permission looks exactly like a server that is down: say both -->
				Can't reach the server. If your browser asked to access your local network, choose Allow.
			{:else if probe.detail === 'wrong-token'}
				That token wasn't accepted — regenerate it in
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- the server's own address on this computer, not an app route -->
				<a href={settingsHref} target="_blank" rel="noreferrer">Settings → Connection</a>.
			{:else if probe.detail === 'origin'}
				This server does not allow this app yet — set <span class="mono">APP_ORIGIN</span> on the server.
			{/if}
		</p>

		<form class="gate-form" onsubmit={submit}>
			<label class="ui-field">
				<span class="ui-field-label">Pairing token</span>
				<div class="gate-row">
					<input
						class="ui-input gate-input"
						type="text"
						bind:value={token}
						bind:this={input}
						autocomplete="off"
						spellcheck="false"
						placeholder="Paste the token"
					/>
					<Button type="submit" disabled={pairing || !token.trim()}>{pairing ? 'Pairing…' : 'Pair'}</Button>
				</div>
			</label>
		</form>

		{#if phase === 'server-down'}
			<p class="gate-help">
				The server isn't running. Start it with <code>node scripts/start.mjs</code> in the app folder, or
				<a href="monster://launch">Launch monster.work</a>.
			</p>
		{/if}
		{#if phase === 'server-down' || (phase === 'unpaired' && probe.detail === null)}
			<p class="gate-help">
				Get it from this computer:
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- the server's own address on this computer, not an app route -->
				<a href={settingsHref} target="_blank" rel="noreferrer">{bare(serverAddress())}/settings → Connection</a>
			</p>
		{/if}
	</div>
</main>
