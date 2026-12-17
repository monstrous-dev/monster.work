<script lang="ts">
	import { goto, invalidateAll } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';
	import Badge from '$lib/components/ui/Badge.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Mark from '$lib/components/ui/Mark.svelte';
	import Switch from '$lib/components/ui/Switch.svelte';
	import Tabs from '$lib/components/ui/Tabs.svelte';
	import PageRail from '$lib/components/PageRail.svelte';
	import type { DemoState } from '$lib/types';
	import SystemCheck from '$lib/components/SystemCheck.svelte';
	import { ApiError, api, serverAddress, type HealthInfo, type SettingsInfo } from '$lib/client/api';
	import { timeAgo } from '$lib/client/format';
	import { processorLine } from '$lib/client/processor-line';
	import { webAppUrl } from '$lib/client/pair';
	import { SETTINGS_TABS, SETTINGS_TAB_LABEL, settingsQuery, type SettingsTab } from '$lib/client/settings-url';
	import type { HarnessInfo } from '$lib/types';
	import { CHANGELOG, type ReleaseKind } from '$lib/client/changelog';

	// The build identity (stamped by vite.config.ts) names the Changelog tab's "running build" line.
	const buildCommit = import.meta.env.BUILD_COMMIT ?? 'dev';
	const buildTime = import.meta.env.BUILD_TIME ?? '';
	/** Release kind → the badge word. A null kind (e.g. an Unreleased block) shows no badge. */
	const KIND_LABEL: Record<NonNullable<ReleaseKind>, string> = {
		major: 'Major',
		minor: 'Minor',
		patch: 'Patch',
		initial: 'Initial release'
	};

	// Settings, calm and tabbed (gauntlet r5, 2): one centred column, no right rail, no card inside
	// a card — a tab bar, then groups of label/value rows separated by whitespace. Each tab is one
	// job: Connection (get the hosted app paired, keep the server up), Checks (is everything
	// installed — the verdict first), Agent (what answers and what runs the work), Storage (where
	// it all lives, and the trust model). ONE primary per tab: "Open the web app" on Connection,
	// none anywhere else.
	let {
		data
	}: { data: { tab: SettingsTab; info: SettingsInfo | null; harness: HarnessInfo | null; failure: string | null } } =
		$props();

	// Writable derived: the load's data is the base; a refresh overrides it, the next navigation resets it.
	let tab = $derived(data.tab);
	let info = $derived(data.info);
	let harness = $derived(data.harness);
	let failure = $derived(data.failure);

	/** The public liveness bit: keeps "Server" honest while the tab is open, and names the ledger's schema. */
	let health = $state<HealthInfo | null>(null);
	let serverUp = $state(true);
	let copied = $state(false);
	let showToken = $state(false);
	let busy = $state(false);
	let toggleBusy = $state(false);
	let credentialsOpen = $state(false);
	let actionError = $state<string | null>(null);

	const tabs = $derived(SETTINGS_TABS.map((t) => ({ value: t, label: SETTINGS_TAB_LABEL[t] })));
	/** The processor row says what works in the one vocabulary (processorLine — the inbox header's words). */
	const line = $derived(processorLine(harness));

	/** The last path segment — a row shows names, not absolute paths (the full path sits in the title). */
	const baseName = (p: string) => p.split(/[\\/]/).pop() ?? p;
	/** `http://127.0.0.1:47190` → `127.0.0.1:47190` — the address as a person reads it. */
	const bare = (url: string) => url.replace(/^https?:\/\//, '');
	/** A models.json gotcha as a person reads it; the exact fix waits in "How to add credentials". */
	function humanizeWarning(w: string) {
		if (/maxTokens|output budget/i.test(w))
			return 'Some models have a small output budget and may stop early — see how to fix it below.';
		if (/baseUrl/i.test(w)) return 'One provider address carries a path pi adds itself — see how to fix it below.';
		return w;
	}

	function go(next: SettingsTab) {
		// resolve() gives the base; the route types do not model a query string, so it is appended here.
		// eslint-disable-next-line svelte/no-navigation-without-resolve
		void goto(`${resolve('/settings')}${settingsQuery(next)}`, { keepFocus: true, noScroll: true });
	}

	// ——— Reading ———

	/** Any answer at all — even a refusal — means the server is up; only a failed fetch means it is not. */
	const reached = (r: PromiseSettledResult<unknown>) => r.status === 'fulfilled' || r.reason instanceof ApiError;

	/** Re-reads the runtime and the liveness bit; the Agent tab every 5 s, any tab when the person comes back. */
	let directAccess = $state<'full' | 'files' | 'off'>('full');
	let directError = $state<string | null>(null);
	let demo = $state<DemoState>({ seeded: false, visible: false, projectId: null, path: null });
	let demoBusy = $state(false);
	let demoError = $state<string | null>(null);
	async function loadDemo() {
		try {
			demo = await api.demoState();
		} catch (e) {
			demoError = e instanceof Error ? e.message : String(e);
		}
	}

	async function loadDirectAccess() {
		try {
			directAccess = (await api.directModeAccess()).directModeAccess;
		} catch (e) {
			directError = e instanceof Error ? e.message : String(e);
		}
	}

	/** The run cap and how many slots are taken right now (Settings → Agent). */
	let maxConcurrentRuns = $state(1);
	let runningRuns = $state(0);
	let concurrencyError = $state<string | null>(null);

	async function loadConcurrency() {
		try {
			const out = await api.concurrency();
			maxConcurrentRuns = out.maxConcurrentRuns;
			runningRuns = out.running;
		} catch (e) {
			concurrencyError = e instanceof Error ? e.message : String(e);
		}
	}

	/** The agent's default model and the picker's options — the models pi can run on this machine. */
	let defaultModel = $state<string | null>(null);
	let agentModels = $state<{ id: string; available: boolean }[]>([]);
	let modelKnown = $state(0);
	let modelError = $state<string | null>(null);
	let modelCatalogError = $state<string | null>(null);

	async function loadAgentModel() {
		try {
			const out = await api.agentModel();
			defaultModel = out.defaultModel;
			agentModels = out.models;
			modelKnown = out.known;
			modelCatalogError = out.error;
			modelError = null;
		} catch (e) {
			modelError = e instanceof Error ? e.message : String(e);
		}
	}

	/** The empty option is the honest "pi default"; a stored pick that lost its credentials stays listed. */
	async function saveDefaultModel(next: string) {
		defaultModel = next === '' ? null : next;
		try {
			const out = await api.setAgentModel(defaultModel);
			defaultModel = out.defaultModel;
			modelError = null;
		} catch (e) {
			modelError = e instanceof Error ? e.message : String(e);
		}
	}

	async function refresh() {
		if (document.visibilityState === 'hidden') return;
		const [h, liveness] = await Promise.allSettled([api.harness({}), api.health({})]);
		serverUp = reached(h) || reached(liveness);
		if (liveness.status === 'fulfilled') health = liveness.value;
		if (h.status === 'fulfilled') {
			harness = h.value;
			failure = null;
		} else {
			failure = h.reason instanceof Error ? h.reason.message : String(h.reason);
		}
	}

	onMount(() => {
		void api.health({}).then(
			(h) => (health = h),
			() => (serverUp = false)
		);
		const every = setInterval(() => {
			if (tab === 'agent') void refresh();
			if (tab === 'agent') void loadDirectAccess();
			if (tab === 'agent') void loadConcurrency();
			if (tab === 'agent') void loadAgentModel();
			if (tab === 'demo') void loadDemo();
		}, 5000);
		const back = () => {
			if (document.visibilityState === 'visible') void refresh();
		};
		document.addEventListener('visibilitychange', back);
		window.addEventListener('focus', back);
		return () => {
			clearInterval(every);
			document.removeEventListener('visibilitychange', back);
			window.removeEventListener('focus', back);
		};
	});

	// ——— Actions ———

	/** One-click pairing (1b): the hosted app opens with the token in its fragment; `noopener` so the new window cannot reach back into this page. */
	function openWebApp() {
		if (!info?.appOrigin) return;
		window.open(webAppUrl(info.appOrigin, info.token), '_blank', 'noopener');
	}

	async function toggleProcessor() {
		if (!harness) return;
		toggleBusy = true;
		actionError = null;
		try {
			harness = { ...harness, processor: await api.setProcessorRunning(!harness.processor.started) };
		} catch (e) {
			actionError = e instanceof Error ? e.message : String(e);
		} finally {
			toggleBusy = false;
		}
	}

	async function copy() {
		if (!info) return;
		try {
			await navigator.clipboard.writeText(info.token);
			copied = true;
			setTimeout(() => (copied = false), 1500);
		} catch (e) {
			actionError = e instanceof Error ? e.message : String(e);
		}
	}

	// Regenerate is destructive (gauntlet r4, D3): every paired browser has to re-pair. Confirmed by
	// a second click on the same button — "Regenerate?" — no modal. The arm settles after 6 s.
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
		const current = info;
		if (!current) return;
		busy = true;
		actionError = null;
		try {
			info = { ...current, token: (await api.regenerateToken()).token };
		} catch (e) {
			actionError = e instanceof Error ? e.message : String(e);
		} finally {
			busy = false;
		}
	}
</script>

<svelte:head>
	<title>{SETTINGS_TAB_LABEL[tab]} · Settings · monster.work</title>
</svelte:head>

<div class="settings" data-tab={tab}>
	<!-- the eyebrow, the H1 that names the tab, and the tab bar 6px under it — no subtitle -->
	<header class="settings-head">
		<h1 class="page-title">Settings</h1>
	</header>

	<div id="settings-panel" class="settings-panel" role="tabpanel" aria-labelledby="tab-{tab}" tabindex="-1">
		{#if !info}
			<p class="read-line" role="status">
				Couldn't read this server's settings{failure ? ` — ${failure}` : ''}.
				<Button variant="link" size="sm" type="button" onclick={() => invalidateAll()}>Retry</Button>
			</p>
		{:else if tab === 'connection'}
			<dl class="kv">
				<div class="kv-row">
					<dt>Server</dt>
					<dd class="kv-line">
						{#if serverUp}
							<Mark tone="ok" /><span>running on <span class="mono">{bare(serverAddress())}</span></span>
						{:else}
							<Mark tone="danger" /><span>not running — <a href="monster://launch">Launch monster.work</a></span>
						{/if}
					</dd>
				</div>
				<div class="kv-row">
					<dt>Hosted app</dt>
					<dd class="kv-line">
						{#if info.appOrigin}
							<span class="mono" title={info.appOrigin}>{bare(info.appOrigin)}</span>
						{:else}
							<span>not configured — set <code>APP_ORIGIN</code> on this server</span>
						{/if}
					</dd>
				</div>
			</dl>

			<!-- the job, as one figure: the tab's one primary and its one line -->
			<section class="settings-section" aria-label="Open the web app">
				<Button
					type="button"
					onclick={openWebApp}
					disabled={!info.appOrigin}
					title={info.appOrigin ? undefined : 'Set APP_ORIGIN on this server to enable the hosted app'}
				>
					Open the web app
				</Button>
				<p class="section-lede muted">Pairs this browser in one step. For another device, use the token.</p>
			</section>
		{:else if tab === 'pairing'}
			<section class="settings-section" aria-label="Pairing token">
				<span class="kicker">Pairing token</span>
				<!-- the secret is masked until asked for; Copy always copies the real token -->
				<div class="token-row">
					<span class="token" class:masked={!showToken}>
						{showToken ? info.token : '•'.repeat(8) + ' ' + info.token.slice(-4)}
					</span>
					<Button
						variant="outline"
						size="sm"
						type="button"
						onclick={() => (showToken = !showToken)}
						aria-pressed={showToken}
					>
						{showToken ? 'Hide' : 'Reveal'}
					</Button>
					<Button variant="outline" size="sm" type="button" onclick={copy}>{copied ? 'Copied' : 'Copy'}</Button>
				</div>
				<p class="kv-help">
					{#if info.appOrigin}
						Open {bare(info.appOrigin)} and paste the token.
					{:else}
						Not possible yet — set <code>APP_ORIGIN</code> on this server first.
					{/if}
				</p>
			</section>
		{:else if tab === 'advanced'}
			<section class="settings-section" aria-label="Installers and secrets">
				<span class="kicker">Installers and secrets</span>
				<dl class="kv">
					<div class="kv-row">
						<dt>Start at login</dt>
						<dd>
							<div class="kv-line"><code>npm run install-autostart</code></div>
							<p class="kv-help">
								In the app folder, on Windows: a hidden Startup-folder script starts the server at every logon. Undo
								with <code>npm run uninstall-autostart</code>.
							</p>
						</dd>
					</div>
					<div class="kv-row">
						<dt>Launch from the web</dt>
						<dd>
							<div class="kv-line"><code>npm run install-launcher</code></div>
							<p class="kv-help">
								Registers the <code>monster://</code> link for this user, so the website's Launch button can start the app.
							</p>
						</dd>
					</div>
					<div class="kv-row">
						<dt>Regenerate token</dt>
						<dd>
							<div class="kv-line">
								<Button
									variant="destructive-outline"
									size="sm"
									type="button"
									onclick={regenerate}
									disabled={busy}
									aria-pressed={armed}
								>
									{busy ? 'Regenerating…' : armed ? 'Regenerate?' : 'Regenerate'}
								</Button>
							</div>
							<p class="kv-help">Every paired browser will need to pair again.</p>
						</dd>
					</div>
				</dl>
			</section>
		{:else if tab === 'checks'}
			<SystemCheck />
		{:else if tab === 'agent'}
			<section class="settings-section" aria-label="The agent runtime">
				<span class="kicker">The agent runtime</span>
				{#if !harness}
					{#if failure}
						<p class="read-line" role="status">
							Couldn't read the agent panel — {failure}. <Button variant="link" size="sm" type="button" onclick={refresh}>
								Retry
							</Button>
						</p>
					{:else}
						<p class="read-line muted" role="status" aria-busy="true">Reading…</p>
					{/if}
				{:else}
					<dl class="kv">
						<div class="kv-row">
							<dt>pi runtime</dt>
							<dd>
								<div class="kv-line">
									{#if harness.pi.authenticated}
										<Mark tone="ok" /><span>
											authenticated — <span class="mono">
												{harness.pi.model?.split('/')[1] ?? harness.pi.model}
											</span><span class="muted">
												· {harness.pi.model?.split('/')[0]}
											</span>
										</span>
									{:else}
										<Mark tone="danger" /><span>not authenticated</span>
									{/if}
								</div>
								{#each [...new Set(harness.pi.warnings)] as warning (warning)}
									<p class="kv-help">{humanizeWarning(warning)}</p>
								{/each}
								{#if harness.pi.error}<p class="kv-help is-bad">{harness.pi.error}</p>{/if}
								<p class="kv-help">
									Lives in <span class="mono" title={harness.pi.agentDir}>…/{baseName(harness.pi.agentDir)}/</span>
									under the app's data folder{#if harness.pi.authenticated}
										· the key is stored locally, never shown{:else}
										— <Button variant="link" size="sm" type="button" onclick={() => (credentialsOpen = true)}>
											add credentials
										</Button>{/if}.
								</p>
							</dd>
						</div>
						<!-- the model every new pi session starts on: the app-wide default the work types may override -->
						<div class="kv-row">
							<dt>Default model</dt>
							<dd>
								<div class="kv-line">
									<select
										class="kv-select"
										value={defaultModel ?? ''}
										onchange={(e) => void saveDefaultModel((e.target as HTMLSelectElement).value)}
										aria-label="The agent's default model"
									>
										<option value="">pi default (no override)</option>
										{#if defaultModel && !agentModels.some((m) => m.id === defaultModel)}
											<option value={defaultModel}>{defaultModel} — stored, no credentials right now</option>
										{/if}
										{#each agentModels as m (m.id)}
											<option value={m.id}>{m.id}</option>
										{/each}
									</select>
								</div>
								<p class="kv-help">
									{#if agentModels.length > 0}
										{agentModels.length} of the {modelKnown} models pi knows have credentials here — these are the ones a
										session can run.
									{:else}
										No model has credentials yet — once auth.json or models.json holds a key, pi's runnable models appear
										here.
									{/if}
									Work types can override this default on their own page.
								</p>
								{#if modelCatalogError}<p class="kv-help is-bad">{modelCatalogError}</p>{/if}
								{#if modelError}<p class="kv-help is-bad">{modelError}</p>{/if}
							</dd>
						</div>
						<!-- the version lives here; whether zeroshot is on PATH is a check's sentence, not this row's -->
						<div class="kv-row">
							<dt>zeroshot</dt>
							<dd class="kv-line">
								{#if harness.zeroshot.onPath}
									<span class="mono">{harness.zeroshot.version}</span>
								{:else}
									<Mark tone="danger" />
									<span>not found.</span>
									<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- resolve() gives the route; its query string is appended here -->
									<a href={`${resolve('/settings')}${settingsQuery('checks')}`}>The fix is in Checks</a>
								{/if}
							</dd>
						</div>
						<!-- the control and its state on the value line; its explanation one 12px muted line under its own row -->
						<div class="kv-row">
							<dt>Background processor</dt>
							<dd>
								<div class="kv-line">
									<Switch
										aria-label="Run the background processor"
										checked={harness.processor.started}
										disabled={toggleBusy || harness.processorDisabled}
										onchange={toggleProcessor}
									/>
									<span class="proc-state" class:is-working={harness.processor.active}>
										<Mark tone={harness.processor.started ? null : 'attention'} />
										{line?.state === 'off' ? 'off' : (line?.state ?? 'idle')}
									</span>
									<span class="muted">
										{#if !harness.processor.started}
											nothing starts on its own until it is switched on
										{:else if line?.verb}
											{line.text}{#if line.waiting > 0}
												· {line.waiting} waiting{/if}
											· since {harness.processor.startedAt ? timeAgo(harness.processor.startedAt) : 'just now'}
										{:else}
											{harness.processor.queueDepth > 0
												? `${harness.processor.queueDepth} waiting for a slot`
												: 'the queue is clear'}
										{/if}
										<span class="ui-num">
											· {harness.processor.ticks} ticks{#if harness.processor.lastTickAt}
												· last {timeAgo(harness.processor.lastTickAt)}{/if}
										</span>
									</span>
								</div>
								<p class="kv-help">
									Every 5 s: classify the newest item, confirm a sound proposal, start one run at a time. It never
									approves a delivery and never retries a failed run.
								</p>
								{#if harness.processorDisabled}<p class="kv-help">
										Switched off by <code>MONSTER_NO_PROCESSOR</code> — the toggle is inert.
									</p>{/if}
								{#if harness.processor.lastError}<p class="kv-help is-bad">{harness.processor.lastError}</p>{/if}
							</dd>
						</div>
						<div class="kv-row">
							<dt>Live runs</dt>
							<dd class="kv-line">
								{#if harness.liveRuns.length === 0}
									<span class="muted">none</span>
								{:else}
									<ul class="points runs-live">
										{#each harness.liveRuns as run (run.id)}
											<li>
												<a href={resolve(`/work/${run.publicId}`)}>{run.title}</a><span class="muted">
													· since {timeAgo(run.startedAt)}
												</span>
											</li>
										{/each}
									</ul>
								{/if}
							</dd>
						</div>
						<div class="kv-row">
							<dt>Direct-mode access</dt>
							<dd>
								<div class="kv-line">
									<select
										class="kv-select"
										value={directAccess}
										onchange={async (e) => {
											const v = (e.target as HTMLSelectElement).value as 'full' | 'files' | 'off';
											directAccess = v;
											try {
												await api.setDirectModeAccess(v);
											} catch (err) {
												directError = err instanceof Error ? err.message : String(err);
											}
										}}
										aria-label="Direct-mode access"
									>
										<option value="full">Full — read, edit and run commands</option>
										<option value="files">Files — read and edit only</option>
										<option value="off">Off — no direct sessions</option>
									</select>
								</div>
								<p class="kv-help">Applies to every project's direct sessions. Managed mode is unaffected.</p>
								{#if directError}<p class="kv-help is-bad">{directError}</p>{/if}
							</dd>
						</div>
						<div class="kv-row">
							<dt>Runs at once</dt>
							<dd>
								<div class="kv-line">
									<select
										class="kv-select"
										value={String(maxConcurrentRuns)}
										onchange={async (e) => {
											const n = Number((e.target as HTMLSelectElement).value);
											maxConcurrentRuns = n;
											try {
												const out = await api.setConcurrency(n);
												maxConcurrentRuns = out.maxConcurrentRuns;
												runningRuns = out.running;
												concurrencyError = null;
											} catch (err) {
												concurrencyError = err instanceof Error ? err.message : String(err);
											}
										}}
										aria-label="How many runs may work at once"
									>
										<option value="1">1 — one run owns the working tree (default)</option>
										<option value="2">2 — 2 projects in parallel</option>
										<option value="3">3 — 3 projects in parallel</option>
										<option value="4">4 — 4 projects in parallel</option>
										<option value="5">5 — 5 projects in parallel</option>
										<option value="6">6 — 6 projects in parallel</option>
										<option value="7">7 — 7 projects in parallel</option>
										<option value="8">8 — 8 projects in parallel</option>
									</select>
									{#if runningRuns > 0}
										<span class="muted">{runningRuns} running now</span>
									{/if}
								</div>
								<p class="kv-help">
									How many runs may work at once — default 1. A run edits its project's working tree, so runs on the
									SAME project always queue behind each other (one cluster per tree) no matter what this says; the
									number is how many DIFFERENT projects may run in parallel. Each run is a full agent cluster — keep it
									modest unless the machine keeps up.
								</p>
								{#if concurrencyError}<p class="kv-help is-bad">{concurrencyError}</p>{/if}
							</dd>
						</div>
					</dl>

					<details class="disclose" bind:open={credentialsOpen}>
						<summary>How to add credentials</summary>
						<!-- A div, not a p: the HTML parser closes a <p> at the first <li>, which breaks hydration. -->
						<div class="disclose-body points">
							<li>
								Quickest: copy a working pi setup in (PowerShell) —
								<code>
									Copy-Item ~\.pi\agent\auth.json, ~\.pi\agent\models.json, ~\.pi\agent\settings.json {harness.pi
										.agentDir}
								</code>
								omit the files you do not have.
							</li>
							<li>
								By hand: <span class="mono">auth.json</span> holds a built-in provider's key, e.g.
								<code>{'{ "anthropic": { "type": "api_key", "key": "…" } }'}</code>;
								<span class="mono">models.json</span>
								holds custom OpenAI-compatible providers with an <code>apiKey</code> and a <code>baseUrl</code>.
							</li>
							<li>
								An optional <span class="mono">settings.json</span> in the same folder pins the model (<code>
									defaultProvider
								</code>, <code>defaultModel</code>); otherwise the first available model is used.
							</li>
							<li>The server notices a changed file on the next message — no restart.</li>
						</div>
					</details>
				{/if}
			</section>
		{:else if tab === 'storage'}
			<section class="settings-section" aria-label="Where state lives">
				<span class="kicker">Where state lives</span>
				<dl class="kv">
					<div class="kv-row">
						<dt>Data home</dt>
						<dd class="kv-line"><span class="mono">{info.home}</span></dd>
					</div>
					<div class="kv-row">
						<dt>Database</dt>
						<dd class="kv-line"><span class="mono">{info.dbPath}</span></dd>
					</div>
					<div class="kv-row">
						<dt>Items</dt>
						<dd class="kv-line"><span class="mono">{info.itemsDir}</span></dd>
					</div>
					<div class="kv-row">
						<dt>Schema</dt>
						<dd class="kv-line">
							{#if health}<span class="mono">{health.schema}</span>{:else}<span class="muted">—</span>{/if}
						</dd>
					</div>
					<div class="kv-row">
						<dt>Port</dt>
						<dd class="kv-line"><span class="mono">{info.port}</span></dd>
					</div>
				</dl>
			</section>

			<section class="settings-section" aria-label="Trust model">
				<span class="kicker">Trust model</span>
				<p class="trust">
					The server binds loopback only and answers only <code>127.0.0.1:{info.port}</code> or a loopback
					<code>localhost:{info.port}</code> — anything else is turned away. A request from a web page must come from
					the allowed hosted origin <em>and</em> present the pairing token; only the liveness check is public, and it says
					nothing more than "up". There are no accounts: one operator, one machine, one static secret kept in the hosted app's
					localStorage.
				</p>
			</section>
		{:else if tab === 'demo'}
			<section class="settings-section" aria-label="The demo project">
				<span class="kicker">The demo project</span>
				<div class="kv-line demo-line">
					<span class="ui-field-label">Visibility</span>
					<Switch
						aria-label="Show the demo project"
						disabled={demoBusy}
						checked={demo.visible}
						onchange={async (e) => {
							const checked = (e.currentTarget as HTMLInputElement).checked;
							demoBusy = true;
							try {
								demo = await api.setDemoVisible(checked);
								await invalidateAll();
							} catch (e) {
								demoError = e instanceof Error ? e.message : String(e);
							} finally {
								demoBusy = false;
							}
						}}
					/>
					<span>{demo.visible ? 'Shown everywhere' : 'Hidden'}</span>
				</div>
				<p class="kv-help">
					The demo ships with the app: a real git-inited folder{#if demo.path}
						(<span class="mono" title={demo.path}>{demo.path}</span>){/if}, three backlog items in the structured Goal /
					Requirements / Criteria shape, and two direct sessions with recorded turns. Hidden means every surface stops
					listing it — nothing is deleted, and the folder stays on disk.
				</p>
				{#if demoError}<p class="kv-help is-bad">{demoError}</p>{/if}
				{#if !demo.seeded}
					<p class="kv-help">This ledger predates the demo — it was never seeded here.</p>
				{/if}
			</section>
		{:else if tab === 'changelog'}
			<section class="settings-section" aria-label="Running build">
				<span class="kicker">Running build</span>
				<p class="kv-help">
					This build is <span class="mono">{buildCommit}</span>{#if buildTime}, made <time>
							{new Date(buildTime).toLocaleString()}
						</time>{/if}. Everything that shipped is below, newest first — Major breaks or changes the shape, Minor adds
					features, Patch fixes.
				</p>
			</section>
			{#each CHANGELOG as entry (entry.version)}
				<section class="settings-section cl-entry" aria-label="Version {entry.version}">
					<div class="cl-head">
						<span class="cl-version mono">{entry.version}</span>
						{#if entry.kind}<Badge variant="tag">{KIND_LABEL[entry.kind]}</Badge>{/if}
						<time class="cl-date">{entry.date}</time>
					</div>
					{#each entry.sections as section (section.label)}
						<p class="cl-label">{section.label}</p>
						<ul class="cl-items">
							{#each section.items as item, i (i)}<li>{@html item}</li>{/each}
						</ul>
					{/each}
				</section>
			{/each}
		{/if}

		{#if actionError}
			<p class="read-line is-bad" role="alert">{actionError}</p>
		{/if}
	</div>
</div>

<PageRail label="Settings sections">
	<div class="rail">
		<Tabs
			class="settings-tabs"
			label="Settings tabs"
			controls="settings-panel"
			value={tab}
			items={tabs}
			onselect={go}
		/>
	</div>
</PageRail>

<style>
	/* The Changelog tab: version rows read as a quiet ledger — mono version, tag badge, date on the
	   muted side, then the Keep-a-Changelog groups as labelled lists. Scoped here because every
	   other settings style is a page-level layout rule in app.css. */
	.cl-entry {
		padding-top: 8px;
	}
	.cl-head {
		display: flex;
		align-items: center;
		gap: 10px;
	}
	.cl-version {
		font-size: 14px;
		font-weight: 600;
	}
	.cl-date {
		margin-left: auto;
		font-size: 12px;
		color: hsl(var(--muted-foreground));
	}
	.cl-label {
		margin: 14px 0 4px;
		font-size: 11px;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: hsl(var(--muted-foreground));
	}
	.cl-items {
		margin: 0;
		padding: 0 0 0 18px;
		display: grid;
		gap: 6px;
	}
	.cl-items li {
		font-size: 13.5px;
		line-height: 1.55;
		color: hsl(var(--foreground));
	}
	.cl-items :global(code) {
		font-family: var(--font-mono);
		font-size: 12px;
	}
</style>
