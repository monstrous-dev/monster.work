<script lang="ts">
	import SystemCheck from '$lib/components/SystemCheck.svelte';
	import { api, type SettingsInfo } from '$lib/client/api';

	let { data }: { data: SettingsInfo } = $props();

	// Writable derived: the load's data is the base; regenerating overrides it, the next navigation resets it.
	let info = $derived(data);
	let copied = $state(false);
	let busy = $state(false);
	let error = $state<string | null>(null);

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
		Where this monster.work keeps its state, the one secret that lets the hosted app talk to it, and whether its
		in-process pi runtime can answer.
	</p>
</header>

{#if error}
	<p class="notice error" role="alert">{error}</p>
{/if}

<div class="grid-2">
	<SystemCheck />

	<section class="card card-pad">
		<span class="kicker card-kicker">Pairing token</span>
		<p class="muted" style="margin:0 0 12px">
			Generated at first boot. The hosted app at <span class="mono">{info.appOrigin ?? '(no APP_ORIGIN set)'}</span>
			must present it on every cross-origin call; anything else is refused. Same-origin local traffic never needs it.
		</p>
		<div class="token">{info.token}</div>
		<div class="inline" style="margin-top:12px">
			<button class="btn" onclick={copy}>{copied ? 'Copied' : 'Copy'}</button>
			<button class="btn danger" onclick={regenerate} disabled={busy}>Regenerate</button>
		</div>
	</section>

	<dl class="rows card card-pad">
		<span class="kicker card-kicker" style="grid-column:1/-1">Storage</span>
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
			{:else}<span class="badge st-failed">not found</span>{/if}
		</dd>
	</dl>

	<section class="card card-pad" style="grid-column:1/-1">
		<span class="kicker card-kicker">pi runtime</span>
		{#if info.pi.authenticated}
			<p class="notice ok">Authenticated — a new conversation uses <span class="mono">{info.pi.model}</span>.</p>
		{:else}
			<p class="notice error">
				pi is not authenticated — chat and grilling answer with an error until credentials are added below.
			</p>
		{/if}
		{#if info.pi.error}
			<p class="notice error">{info.pi.error}</p>
		{/if}
		{#each info.pi.warnings as warning (warning)}
			<p class="notice warn">{warning}</p>
		{/each}
		<dl class="rows">
			<dt>Agent dir</dt>
			<dd><span class="mono">{info.pi.agentDir}</span></dd>
			<dt>auth.json</dt>
			<dd><span class="mono">{info.pi.authPath}</span></dd>
			<dt>models.json</dt>
			<dd><span class="mono">{info.pi.modelsPath}</span></dd>
		</dl>
		<p class="points" style="margin-top:12px">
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
		</p>
	</section>

	<section class="card card-pad" style="grid-column:1/-1">
		<span class="kicker card-kicker">Trust model</span>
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
	</section>
</div>
