<script lang="ts">
	import { tick } from 'svelte';
	import { PROBING, serverUrl, type ConnectionProbe } from '$lib/client/api';
	import InstallWizard from '$lib/components/InstallWizard.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Spinner from '$lib/components/ui/Spinner.svelte';

	// The hosted SPA's one gate (J5): until the shell's probe says 'paired', this fills the whole
	// canvas INSTEAD of the rail and the page — no ledger UI is ever drawn behind it, so the hosted
	// app can never fake a working ledger. Calm, in one figure (gauntlet r5): a title, where the
	// server is, one line of state, and ONE next action (no local UI, 2026-12-08):
	//   • server down → Start monster.work through the monster:// launcher (polled for 30 s), or
	//     — when this browser has never seen a server, or a start attempt failed — the install
	//     wizard first;
	//   • server up, not paired → the token field, with `npm run token` as the way to get one.
	// The shell owns the probe; this only says it and takes the token / fires the launcher.

	let {
		probe = PROBING,
		pairing = false,
		onpair,
		onrecheck
	}: {
		/** The latest probe; 'probing' until the first one answers. */
		probe?: ConnectionProbe;
		/** True while the entered token is being tried. */
		pairing?: boolean;
		/** Tries the entered token against the server — the shell stores it only when it is accepted. */
		onpair: (token: string) => Promise<void>;
		/** Re-probes now — the start flow polls it while the launcher brings the server up. */
		onrecheck: () => Promise<unknown>;
	} = $props();

	let token = $state('');
	let input = $state<HTMLInputElement | null>(null);

	const phase = $derived(probe.state);
	/** Something is wrong (and the line says what): the server cannot be reached, or the token was refused. */
	const bad = $derived(phase === 'server-down' || probe.detail !== null);

	/** `http://127.0.0.1:47190` → `127.0.0.1:47190` — the address as a person reads it. */
	const bare = (url: string) => url.replace(/^https?:\/\//, '');

	/** The localStorage flag the shell sets once a probe has answered from this browser: the machine is installed. */
	const INSTALLED_KEY = 'monster.installed';
	/** The monster:// URL that starts the local server and opens this app with the pairing token. */
	const LAUNCH_URL = 'monster://launch/hosted';

	// The start/install flow's mode: 'idle' shows the one CTA the phase calls for, 'starting'
	// waits for the launcher, 'start-failed' offers the wizard, 'wizard' replaces this gate box.
	let mode = $state<'idle' | 'starting' | 'start-failed' | 'wizard'>('idle');
	let installed = $state(false);
	let startedAt = $state(0);

	// Read once on mount: has a server ever answered from this browser? Private mode → not installed.
	$effect(() => {
		try {
			installed = window.localStorage.getItem(INSTALLED_KEY) === '1';
		} catch {
			installed = false;
		}
	});

	// Leaving server-down (the server answered) resets the flow: the wizard goes away on its own.
	$effect(() => {
		if (phase !== 'server-down') mode = 'idle';
	});

	// Paste is the expected input: the field takes focus once the probe says the server is up but
	// unpaired — and again after a refused token, with the wrong one selected so the next paste
	// replaces it. NOT at mount: the router's own first commit blurs whatever was focused
	// during boot (it removes focus before it updates the component tree), a millisecond later.
	$effect(() => {
		if (phase !== 'unpaired') return;
		void probe.detail;
		void tick().then(() => {
			input?.focus();
			input?.select();
		});
	});

	// While the launcher brings the server up: re-probe every 2 s; 30 s without an answer means
	// nothing started (the browser probably had no monster:// handler to offer) → the wizard.
	$effect(() => {
		if (mode !== 'starting') return;
		const poll = setInterval(() => {
			if (Date.now() - startedAt >= 30_000) {
				mode = 'start-failed';
				return;
			}
			void onrecheck();
		}, 2_000);
		return () => clearInterval(poll);
	});

	/** Fires the monster:// launcher and waits for the server it starts. */
	function start() {
		startedAt = Date.now();
		mode = 'starting';
		window.location.href = LAUNCH_URL;
	}

	async function submit(e: SubmitEvent) {
		e.preventDefault();
		const value = token.trim();
		if (!value || pairing) return;
		await onpair(value);
	}
</script>

<main class="gate">
	<div class="gate-box">
		{#if mode === 'wizard' && phase === 'server-down'}
			<InstallWizard {onrecheck} onclose={() => (mode = 'idle')} />
		{:else}
			<span class="kicker">monster.work</span>
			<h1 class="gate-title">Connect to your server</h1>
			<p class="gate-lede">
				monster.work runs on this computer; this app talks to it at <span class="mono">{bare(serverUrl())}</span>.
			</p>

			<!-- one live region, so every change of state is announced: what is wrong, that the
			     browser's local-network prompt is coming and Allow is the answer, or what the
			     launcher start is doing -->
			<p class="gate-state" class:is-bad={bad && mode !== 'starting'} role="status" aria-live="polite">
				{#if phase === 'probing'}
					Looking for the server… Your browser may ask to access your local network — choose Allow.
				{:else if phase === 'server-down' && mode === 'starting'}
					<Spinner /> Starting monster.work… If your browser asks to open monster.work, choose Open.
				{:else if phase === 'server-down' && mode === 'start-failed'}
					Nothing started. If your browser didn't offer to open monster.work, the launcher isn't installed on this
					computer.
				{:else if phase === 'server-down'}
					Can't reach the server. If your browser asked to access your local network, choose Allow.
				{:else if probe.detail === 'wrong-token'}
					That token wasn't accepted — run <code>npm run token</code> in the app folder and paste the new one.
				{:else if probe.detail === 'origin'}
					This server does not allow this app yet — add
					<code>APP_ORIGIN=https://app.monster.work</code> to <code>app/.env</code> and restart it.
				{/if}
			</p>

			{#if phase === 'server-down' && mode === 'start-failed'}
				<div class="gate-row">
					<Button type="button" onclick={() => (mode = 'wizard')}>Install monster.work</Button>
					<Button variant="link" type="button" onclick={start}>Try again</Button>
				</div>
			{:else if phase === 'server-down' && mode === 'idle' && installed}
				<div class="gate-row">
					<Button type="button" onclick={start}>Start monster.work</Button>
				</div>
				<p class="gate-help">
					<Button variant="link" type="button" onclick={() => (mode = 'wizard')}>
						Not installed on this computer? Install it
					</Button>
				</p>
			{:else if phase === 'server-down' && mode === 'idle'}
				<div class="gate-row">
					<Button type="button" onclick={() => (mode = 'wizard')}>Install monster.work</Button>
				</div>
				<p class="gate-help">
					<Button variant="link" type="button" onclick={start}>Already installed? Start it</Button>
				</p>
			{:else if phase === 'unpaired'}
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
				{#if probe.detail === null}
					<p class="gate-help">
						Get the token on this computer: run <code>npm run token</code> in the app folder.
					</p>
				{/if}
			{/if}
		{/if}
	</div>
</main>
