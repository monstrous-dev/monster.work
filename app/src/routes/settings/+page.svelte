<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import Alert from '$lib/components/ui/Alert.svelte';
	import Badge from '$lib/components/ui/Badge.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Card from '$lib/components/ui/Card.svelte';
	import Skeleton from '$lib/components/ui/Skeleton.svelte';
	import Switch from '$lib/components/ui/Switch.svelte';
	import type { Tone } from '$lib/components/ui/tones';
	import SystemCheck from '$lib/components/SystemCheck.svelte';
	import { api, type SettingsInfo } from '$lib/client/api';
	import { timeAgo } from '$lib/client/format';
	import type { HarnessInfo, UiPresence } from '$lib/types';

	let { data }: { data: { info: SettingsInfo; harness: HarnessInfo | null; presence: UiPresence | null } } = $props();

	// Writable derived: the load's data is the base; regenerating overrides it, the next navigation resets it.
	let info = $derived(data.info);
	let harness = $derived(data.harness);
	let presence = $derived(data.presence);
	let copied = $state(false);
	let busy = $state(false);
	let error = $state<string | null>(null);

	// The System view follows the processor and the live runs every 5 s while the tab is visible.
	let sysError = $state<string | null>(null);
	let toggleBusy = $state(false);

	// How the processor's state reads: green while it works, grey when idle, amber when it is off.
	const processorTone = $derived<Tone>(
		harness?.processor.active ? 'ok' : harness?.processor.started ? 'neutral' : 'warn'
	);

	async function refreshSystem() {
		if (document.visibilityState === 'hidden') return;
		try {
			const [h, p] = await Promise.all([api.harness({ pair: false }), api.presence({ pair: false })]);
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

	async function regenerate() {
		if (!confirm('Regenerate the pairing token? Every paired browser has to re-pair.')) return;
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

<div class="grid-2">
	<SystemCheck />

	<Card kicker="System" class="span-all" aria-label="System">
		{#if sysError}
			<Alert variant="destructive" role="alert">
				Could not read the harness: {sysError}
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
				<dt>Background processor</dt>
				<dd>
					<Switch
						checked={harness.processor.started}
						disabled={toggleBusy || harness.processorDisabled}
						onchange={toggleProcessor}
						label="Background processor"
						description="Every 5 s: classify the newest item, confirm a sound proposal, start one run at a time. It never approves a delivery and never retries a failed run."
					/>
					<p class="muted" style="margin:10px 0 0">
						<span class="ui-dot ui-dot-{processorTone}" aria-hidden="true"></span>
						{#if !harness.processor.started}
							Off — nothing starts on its own.
						{:else if harness.processor.active}
							Working on <strong>{harness.processor.currentTitle}</strong>
							· {harness.processor.phase === 'classifying' ? 'classifying' : 'a zeroshot run'}
							· {harness.processor.queueDepth} more waiting · since {harness.processor.startedAt
								? timeAgo(harness.processor.startedAt)
								: 'just now'}
						{:else}
							Idle{harness.processor.queueDepth > 0 ? ` · ${harness.processor.queueDepth} waiting` : ''}
						{/if}
						<span class="ui-num">
							· {harness.processor.ticks} ticks{#if harness.processor.lastTickAt}
								· last {timeAgo(harness.processor.lastTickAt)}{/if}
						</span>
					</p>
					{#if harness.processorDisabled || harness.processor.lastError}
						<div class="stack" style="margin-top:10px">
							{#if harness.processorDisabled}
								<Alert variant="warn">Switched off by <code>MONSTER_NO_PROCESSOR</code> — the toggle is inert.</Alert>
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
						<strong>yes</strong> — a tab polled {presence.ageMs === null
							? ''
							: `${Math.round(presence.ageMs / 1000)} s`} ago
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
			Generated at first boot. The hosted app at <span class="mono">{info.appOrigin ?? '(no APP_ORIGIN set)'}</span>
			must present it on every cross-origin call; anything else is refused. Same-origin local traffic never needs it.
		</p>
		<div class="token">{info.token}</div>
		<div class="inline" style="margin-top:12px">
			<Button variant="outline" type="button" onclick={copy}>{copied ? 'Copied' : 'Copy'}</Button>
			<Button variant="destructive-outline" type="button" onclick={regenerate} disabled={busy}>Regenerate</Button>
		</div>
	</Card>

	<Card kicker="Storage" compact>
		<dl class="rows">
			<dt>Home</dt>
			<dd><span class="mono">{info.home}</span></dd>
			<dt>SQLite</dt>
			<dd><span class="mono">{info.dbPath}</span></dd>
			<dt>Items</dt>
			<dd><span class="mono">{info.itemsDir}</span></dd>
			<dt>Port</dt>
			<dd><span class="mono">{info.port}</span></dd>
			<dt>zeroshot</dt>
			<dd>
				{#if info.zeroshotVersion}<span class="mono">{info.zeroshotVersion}</span> on PATH
				{:else}<Badge variant="tag" tone="danger">not found</Badge>{/if}
			</dd>
		</dl>
	</Card>

	<Card kicker="pi runtime" class="span-all">
		{#if info.pi.authenticated}
			<Alert variant="ok">Authenticated — a new conversation uses <span class="mono">{info.pi.model}</span>.</Alert>
		{:else}
			<Alert variant="destructive">
				pi is not authenticated — chat, grilling and classification answer with an error until credentials are added
				below.
			</Alert>
		{/if}
		{#if info.pi.error || info.pi.warnings.length > 0}
			<div class="stack" style="margin-top:8px">
				{#if info.pi.error}<Alert variant="destructive">{info.pi.error}</Alert>{/if}
				{#each info.pi.warnings as warning (warning)}
					<Alert variant="warn">{warning}</Alert>
				{/each}
			</div>
		{/if}
		<dl class="rows" style="margin-top:14px">
			<dt>Agent dir</dt>
			<dd><span class="mono">{info.pi.agentDir}</span></dd>
			<dt>auth.json</dt>
			<dd><span class="mono">{info.pi.authPath}</span></dd>
			<dt>models.json</dt>
			<dd><span class="mono">{info.pi.modelsPath}</span></dd>
		</dl>
		<!-- A div, not a p: the HTML parser closes a <p> at the first <li>, which breaks hydration. -->
		<div class="points" style="margin-top:14px">
			<li>
				Quickest: copy a working pi setup in (PowerShell) —
				<code>
					Copy-Item ~\.pi\agent\auth.json, ~\.pi\agent\models.json, ~\.pi\agent\settings.json {info.pi.agentDir}
				</code>
				<br />omit the files you do not have.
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
	</Card>

	<Card kicker="Trust model" class="span-all">
		<ul class="points">
			<li>
				The server binds loopback only and answers only <code>127.0.0.1:{info.port}</code> /
				<code>localhost:{info.port}</code> Host headers (else 421).
			</li>
			<li>
				A request carrying an <code>Origin</code> must be the allowed origin (else 403) and present the pairing token
				(else 401); <code>/healthz</code> alone is public — liveness, nothing more.
			</li>
			<li>
				There are no accounts (no Better Auth): one operator, one machine, one static secret kept in the hosted app's
				localStorage.
			</li>
		</ul>
	</Card>
</div>
