<script lang="ts">
	/** The last path segment — a settings page shows names, not absolute paths (the full path sits in the title). */
	/** A models.json gotcha as a person reads it; the exact fix waits in "How to add credentials". */
	function humanizeWarning(w: string) {
		if (/maxTokens|output budget/i.test(w)) return 'Some models have a small output budget and may stop early — see how to fix it below.';
		if (/baseUrl/i.test(w)) return 'One provider address carries a path pi adds itself — see how to fix it below.';
		return w;
	}
	const baseName = (p: string) => p.split(/[\\/]/).pop() ?? p;
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import Alert from '$lib/components/ui/Alert.svelte';
	import Badge from '$lib/components/ui/Badge.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Card from '$lib/components/ui/Card.svelte';
	import Skeleton from '$lib/components/ui/Skeleton.svelte';
	import { statusBadge } from '$lib/components/ui/tones';
	import { STATUS_LABEL } from '$lib/types';
	import Mark from '$lib/components/ui/Mark.svelte';
	import Switch from '$lib/components/ui/Switch.svelte';
	import SystemCheck from '$lib/components/SystemCheck.svelte';
	import { api, type SettingsInfo } from '$lib/client/api';
	import { timeAgo } from '$lib/client/format';
	import { processorLine } from '$lib/client/processor-line';
	import type { HarnessInfo, UiPresence } from '$lib/types';

	let { data }: { data: { info: SettingsInfo; harness: HarnessInfo | null; presence: UiPresence | null } } = $props();

	// Writable derived: the load's data is the base; regenerating overrides it, the next navigation resets it.
	let info = $derived(data.info);
	let harness = $derived(data.harness);
	let presence = $derived(data.presence);
	let copied = $state(false);
	let showToken = $state(false);
	let busy = $state(false);
	let error = $state<string | null>(null);

	// The processor row says what works in the one vocabulary (processorLine — the inbox header's and
	// the RUNS card's words), never a fourth word of its own (gauntlet r4, B).
	const line = $derived(processorLine(harness));

	// The System view follows the processor and the live runs every 5 s while the tab is visible.
	let sysError = $state<string | null>(null);
	let toggleBusy = $state(false);

	async function refreshSystem() {
		if (document.visibilityState === 'hidden') return;
		try {
			const [h, p] = await Promise.all([api.harness({}), api.presence({})]);
			harness = h;
			presence = p;
			sysError = null;
		} catch (e) {
			sysError = e instanceof Error ? e.message : String(e);
		}
	}

	onMount(() => {
		void refreshSystem();
		const t = setInterval(refreshSystem, 5000);
		return () => clearInterval(t);
	});

	async function reloadHarness() {
		sysError = null;
		try {
			[harness, presence] = await Promise.all([api.harness({}), api.presence({})]);
		} catch (e) {
			sysError = e instanceof Error ? e.message : String(e);
		}
	}

	async function toggleProcessor() {
		if (!harness) return;
		toggleBusy = true;
		error = null;
		try {
			harness = { ...harness, processor: await api.setProcessorRunning(!harness.processor.started) };
		} catch (e) {
			error = e instanceof Error ? e.message : String(e);
		} finally {
			toggleBusy = false;
		}
	}

	async function copy() {
		try {
			await navigator.clipboard.writeText(info.token);
			copied = true;
			setTimeout(() => (copied = false), 1500);
		} catch (e) {
			error = e instanceof Error ? e.message : String(e);
		}
	}

	// Regenerate is destructive (gauntlet r4, D3): every paired browser has to re-pair. Red words on
	// an outline like every other destructive action, and confirmed by a second click on the same
	// button — "Regenerate?" — no modal. The arm settles after 6 s.
	let armed = $state(false);
	let armTimer: ReturnType<typeof setTimeout> | null = null;
	async function regenerate() {
		if (!armed) {
			armed = true;
			armTimer = setTimeout(() => (armed = false), 6000);
			return;
		}
		if (armTimer) clearTimeout(armTimer);
		armed = false;
		busy = true;
		error = null;
		try {
			info = { ...info, token: (await api.regenerateToken()).token };
		} catch (e) {
			error = e instanceof Error ? e.message : String(e);
		} finally {
			busy = false;
		}
	}
</script>

<svelte:head>
	<title>Settings · monster.work</title>
</svelte:head>

<header class="page-head">
	<span class="kicker">Config</span>
	<h1 class="page-title">Settings</h1>
	<p class="page-sub">
		Where this monster.work keeps its state, the one secret that lets the hosted app talk to it, whether its in-process
		pi runtime can answer — and what is running the work right now.
	</p>
</header>

{#if error}
	<Alert variant="destructive" role="alert">{error}</Alert>
{/if}

<!-- Two even columns on a wide screen. The verdict is the page's first element (D1): the system
     check opens the left column unboxed — "All 10 checks pass", then the probes as a table —
     beside it the pi runtime; the harness, the pairing token and the storage on the right; the
     trust model spans the full width underneath. -->
<div class="grid-2 is-even settings-grid">
	<div class="stack settings-left">
	<SystemCheck />

	<Card kicker="pi runtime" aria-label="pi runtime">
		{#if info.pi.authenticated}
			<Alert variant="ok">Authenticated — a new conversation talks to <span class="mono">{info.pi.model}</span>.</Alert>
		{:else}
			<Alert variant="destructive">
				pi is not authenticated — chat, grilling and classification answer with an error until credentials are added
				below.
			</Alert>
		{/if}
		{#if info.pi.error || info.pi.warnings.length > 0}
			<div class="stack" style="margin-top:8px">
				{#if info.pi.error}<Alert variant="destructive">{info.pi.error}</Alert>{/if}
				{#each [...new Set(info.pi.warnings)] as warning (warning)}
					<Alert variant="default">{humanizeWarning(warning)}</Alert>
				{/each}
			</div>
		{/if}
		<dl class="rows" style="margin-top:12px">
			<dt>Model</dt>
			<dd>{info.pi.model ? info.pi.model.split('/')[1] : '—'}<span class="muted"> · {info.pi.model ? info.pi.model.split('/')[0] : ''}</span></dd>
			<dt>Lives in</dt>
			<dd><span class="mono" title={info.pi.agentDir}>{baseName(info.pi.agentDir)}/</span> <span class="muted">under the app's data folder</span></dd>
			<dt>Key</dt>
			<dd>stored locally, never shown</dd>
		</dl>
		<!-- A div, not a p: the HTML parser closes a <p> at the first <li>, which breaks hydration. -->
		<details class="setup" style="margin-top:12px">
			<summary>How to add credentials</summary>
		<div class="points" style="margin-top:8px">
			<li>
				Quickest: copy a working pi setup in (PowerShell) —
				<code>
					Copy-Item ~\.pi\agent\auth.json, ~\.pi\agent\models.json, ~\.pi\agent\settings.json {info.pi.agentDir}
				</code>
				omit the files you do not have.
			</li>
			<li>
				By hand: <span class="mono">auth.json</span> holds a built-in provider's key, e.g.
				<code>{'{ "anthropic": { "type": "api_key", "key": "…" } }'}</code>; <span class="mono">models.json</span> holds
				custom OpenAI-compatible providers with an <code>apiKey</code> and a <code>baseUrl</code>.
			</li>
			<li>
				An optional <span class="mono">settings.json</span> in the same folder pins the model (<code>
					defaultProvider
				</code>, <code>defaultModel</code>); otherwise the first available model is used.
			</li>
			<li>The server notices a changed file on the next message — no restart.</li>
		</div>
		</details>
	</Card>

		{#if harness && harness.recentRuns.length > 0}
			<Card kicker="Recent runs" compact>
				<ul class="recent-runs">
					{#each harness.recentRuns as r (r.id)}
						<li>
							<a href={resolve(`/work/${r.itemPublicId}`)} class="recent-run">
								<Badge variant="tag" tone={statusBadge(r.status).tone}>{STATUS_LABEL[r.status] ?? r.status}</Badge>
								<span class="recent-run-title">{r.itemTitle}</span>
								<span class="muted mono ui-num">{timeAgo(r.finishedAt ?? r.startedAt)}</span>
							</a>
							<p class="recent-run-sentence">{r.sentence}</p>
						</li>
					{/each}
				</ul>
			</Card>
		{/if}
	</div>

	<div class="stack settings-right">
	<Card kicker="System" aria-label="System">
		{#if sysError}
			<Alert variant="destructive" role="alert">
				The runtime could not be read just now — <Button variant="link" size="sm" type="button" onclick={reloadHarness}>try again</Button>.
				<span class="muted mono" style="font-size:11px" title={sysError}></span>
				<Button variant="outline" size="sm" type="button" onclick={refreshSystem}>Retry</Button>
			</Alert>
		{:else if !harness}
			<p class="muted" aria-busy="true">Reading the harness…</p>
			<Skeleton class="ui-skeleton-text" />
			<Skeleton class="ui-skeleton-text" />
		{:else}
			<dl class="rows sys-rows">
				<dt>zeroshot</dt>
				<dd>
					{#if harness.zeroshot.onPath}<span class="mono">{harness.zeroshot.version}</span> on PATH
					{:else}<Badge variant="tag" tone="danger">not found</Badge>{/if}
				</dd>
				<dt>pi runtime</dt>
				<dd>
					{#if harness.pi.authenticated}authenticated — <span class="mono">{harness.pi.model}</span>
					{:else}<Badge variant="tag" tone="danger">not authenticated</Badge>{/if}
				</dd>
				<!-- a label/value row (P4): the control and its state on the value line; the control's
				     explanation is one 12px muted line indented under its own row -->
				<dt>Background processor</dt>
				<dd>
					<div class="sys-row-line">
						<Switch
							aria-label="Run the background processor"
							checked={harness.processor.started}
							disabled={toggleBusy || harness.processorDisabled}
							onchange={toggleProcessor}
						/>
						<span class="proc-state" class:is-working={harness.processor.active}>
							<Mark tone={harness.processor.started ? null : 'attention'} />
							{line?.state === 'off' ? 'off' : line?.state ?? 'idle'}
						</span>
						<span class="muted">
							{#if !harness.processor.started}
								nothing starts on its own until it is switched on
							{:else if line?.verb}
								{line.text}{#if line.waiting > 0} · {line.waiting} waiting{/if}
								· since {harness.processor.startedAt ? timeAgo(harness.processor.startedAt) : 'just now'}
							{:else}
								{harness.processor.queueDepth > 0 ? `${harness.processor.queueDepth} waiting for a slot` : 'the queue is clear'}
							{/if}
							<span class="ui-num">
								· {harness.processor.ticks} ticks{#if harness.processor.lastTickAt}
									· last {timeAgo(harness.processor.lastTickAt)}{/if}
							</span>
						</span>
					</div>
					<p class="sys-row-help">
						Every 5 s: classify the newest item, confirm a sound proposal, start one run at a time. It never approves a delivery and never retries a failed run.
					</p>
					{#if harness.processorDisabled || harness.processor.lastError}
						<div class="stack" style="margin-top:10px">
							{#if harness.processorDisabled}
								<Alert variant="default">Switched off by <code>MONSTER_NO_PROCESSOR</code> — the toggle is inert.</Alert>
							{/if}
							{#if harness.processor.lastError}
								<Alert variant="destructive">{harness.processor.lastError}</Alert>
							{/if}
						</div>
					{/if}
				</dd>
				<dt>Live runs</dt>
				<dd>
					{#if harness.liveRuns.length === 0}
						<span class="muted">none</span>
					{:else}
						<ul class="points" style="margin:0">
							{#each harness.liveRuns as run (run.id)}
								<li>
									<a href={resolve(`/work/${run.publicId}`)}>{run.title}</a>
									<span class="muted mono ui-num"> · #{run.id} · since {timeAgo(run.startedAt)}</span>
								</li>
							{/each}
						</ul>
					{/if}
				</dd>
				<dt>Webapp open</dt>
				<dd>
					{#if !presence}
						<span class="muted">unknown</span>
					{:else if presence.uiOpen}
						open — this tab, just now
					{:else}
						no — {presence.lastUiPollAt
							? `last seen ${timeAgo(new Date(presence.lastUiPollAt).toISOString())}`
							: 'never polled'}
					{/if}
				</dd>
			</dl>
		{/if}
	</Card>
		<Card kicker="Pairing token">
			<p class="muted" style="margin:0 0 12px">
				Generated at first boot. The hosted app at <span class="mono">{info.appOrigin ?? '(none allowed yet — start the server with the hosted origin set)'}</span>
				must present it on every cross-origin call; anything else is refused. Same-origin local traffic never needs it.
			</p>
			<!-- the secret is masked until asked for; Copy always copies the real token -->
			<div class="token" class:masked={!showToken}>{showToken ? info.token : '•'.repeat(8) + ' ' + info.token.slice(-4)}</div>
			<!-- three quiet buttons of one size: Reveal and Copy are outline, Regenerate is the same
			     button in red (D3) — one family, the colour carries the meaning; a second click confirms -->
			<div class="inline" style="margin-top:12px">
				<Button variant="outline" size="sm" type="button" onclick={() => (showToken = !showToken)}>{showToken ? 'Hide' : 'Reveal'}</Button>
				<Button variant="outline" size="sm" type="button" onclick={copy}>{copied ? 'Copied' : 'Copy'}</Button>
				<Button variant="destructive-outline" size="sm" type="button" onclick={regenerate} disabled={busy} aria-pressed={armed}>
					{busy ? 'Regenerating…' : armed ? 'Regenerate?' : 'Regenerate'}
				</Button>
			</div>
		</Card>

		<Card kicker="Storage" compact>
			<dl class="rows">
				<dt>Everything lives in</dt>
				<dd><span class="mono" title={info.home}>…/{baseName(info.home)}/</span></dd>
				<dt>The ledger</dt>
				<dd><span class="mono" title={info.dbPath}>{baseName(info.dbPath)}</span></dd>
				<dt>Each item's files</dt>
				<dd><span class="mono" title={info.itemsDir}>…/{baseName(info.itemsDir)}/</span></dd>
				<dt>Port</dt>
				<dd><span class="mono">{info.port}</span></dd>
				<!-- zeroshot belongs to the checks table (D2), not to storage -->
			</dl>
		</Card>


	</div>

	<Card kicker="Trust model" class="span-all" aria-label="Trust model">
		<ul class="points">
			<li>
				The server binds loopback only and answers only <code>127.0.0.1:{info.port}</code> /
				a loopback <code>localhost:{info.port}</code> Host header — anything else is turned away.
			</li>
			<li>
				A request from a web page must come from the allowed hosted origin <em>and</em> present the pairing token;
				only the liveness check is public, and it says nothing more than "up".
			</li>
			<li>
				There are no accounts (no Better Auth): one operator, one machine, one static secret kept in the hosted app's
				localStorage.
			</li>
		</ul>
	</Card>
</div>
