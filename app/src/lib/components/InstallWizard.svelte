<script lang="ts">
	import Button from '$lib/components/ui/Button.svelte';
	import Spinner from '$lib/components/ui/Spinner.svelte';

	// The install wizard (2026-12-15): three steps — Node, the one-line installer, connect. The
	// installer (repo-root install.ps1 / install.sh) does the download-build-register-start flow;
	// one (or a start attempt failed). Every command is copy-paste PowerShell on Windows;
	// the local server is down and this browser has never seen one (or a start attempt failed).
	// The gate stays mounted behind this — once the server answers, the probe leaves 'server-down'
	// and the whole gate (this wizard with it) goes away on its own.

	let {
		onrecheck,
		onclose
	}: {
		/** Re-probes now — the last step polls it so the gate disappears the moment the server answers. */
		onrecheck: () => Promise<unknown>;
		/** Back to the gate (before the server was up). */
		onclose: () => void;
	} = $props();

	interface Step {
		title: string;
		why: string;
		commands: string[];
		note: string;
	}

	const STEPS: Step[] = [
		{
			title: 'Check what you need',
			why: 'monster.work runs on your machine and needs Node 22 or newer. That is all — no git, no repository, no app folder to find.',
			commands: ['node -v'],
			note: 'If node -v prints less than v22 — or nothing — install Node from nodejs.org first. Optional, for running work items: npm i -g @the-open-engine/zeroshot'
		},
		{
			title: 'Install it — one line',
			why: 'Downloads the app to your user folder, installs and builds it, registers the monster:// launcher and starts the server. The installer can be re-run any time to update.',
			commands: [
				'irm https://raw.githubusercontent.com/monstrous-dev/monster.work/main/install.ps1 | iex',
				'curl -fsSL https://raw.githubusercontent.com/monstrous-dev/monster.work/main/install.sh | sh'
			],
			note: 'First line: Windows PowerShell. Second line: macOS / Linux Terminal. Takes a few minutes — it installs dependencies and builds.'
		},
		{
			title: 'Start and connect',
			why: 'The installer already started the server and opened app.monster.work — this page connects by itself the moment the server answers. Any later time: the monster:// launcher (installed above) starts it for you.',
			commands: [],
			note: ''
		}
	];

	let step = $state(0);
	let copied = $state(-1);
	let copyTimer: ReturnType<typeof setTimeout> | undefined;

	const current = $derived(STEPS[step]);
	const last = $derived(step === STEPS.length - 1);

	// While the last step is up, poll so the gate disappears the moment the server answers.
	$effect(() => {
		if (!last) return;
		const poll = setInterval(() => void onrecheck(), 2_000);
		return () => clearInterval(poll);
	});

	async function copy(i: number, cmd: string) {
		try {
			await navigator.clipboard.writeText(cmd);
			copied = i;
			clearTimeout(copyTimer);
			copyTimer = setTimeout(() => (copied = -1), 1_500);
		} catch {
			/* clipboard refused — the command is readable on screen anyway */
		}
	}

	/** The one-click start, same as the gate's Start button: the launcher starts the server. */
	function launch() {
		window.location.href = 'monster://launch/hosted';
	}
</script>

<div class="wizard">
	<span class="kicker">monster.work</span>
	<h1 class="gate-title">Install monster.work</h1>
	<p class="gate-help">Step {step + 1} of {STEPS.length} — {current.title}</p>
	<p class="gate-lede">{current.why}</p>

	{#if last}
		<div class="gate-row">
			<Button type="button" onclick={launch}>Start monster.work</Button>
		</div>
	{/if}

	{#each current.commands as cmd, i (cmd)}
		<div class="wizard-cmd">
			<pre class="mono">{cmd}</pre>
			<Button variant="link" size="sm" type="button" onclick={() => copy(i, cmd)}>
				{copied === i ? 'Copied' : 'Copy'}
			</Button>
		</div>
	{/each}

	{#if current.note}
		<p class="gate-help">{current.note}</p>
	{/if}

	{#if last}
		<p class="gate-state" role="status" aria-live="polite">
			<Spinner /> Waiting for your server on 127.0.0.1:47190…
		</p>
	{/if}

	<div class="gate-row wizard-foot">
		{#if step > 0}
			<Button variant="link" type="button" onclick={() => (step -= 1)}>Back</Button>
		{/if}
		{#if !last}
			<Button type="button" onclick={() => (step += 1)}>Next</Button>
		{/if}
		<Button variant="link" type="button" onclick={onclose}>Cancel</Button>
	</div>
</div>

<style>
	/* The wizard rides inside the gate's .gate-box (global classes); only its own bits are here. */
	.wizard-cmd {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
	}
	.wizard-cmd pre {
		flex: 1;
		margin: 0.25rem 0;
		overflow-x: auto;
	}
	.wizard-foot {
		margin-top: 1.5rem;
	}
</style>
