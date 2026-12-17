<script lang="ts">
	import { goto, invalidateAll } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { api } from '$lib/client/api';
	import { timeAgo } from '$lib/client/format';
	import type { RunEngine, WorkType, WorkTypeGraphDetail } from '$lib/types';
	import Alert from '$lib/components/ui/Alert.svelte';
	import Badge from '$lib/components/ui/Badge.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Card from '$lib/components/ui/Card.svelte';
	import Icon from '$lib/components/ui/Icon.svelte';
	import PageRail from '$lib/components/PageRail.svelte';
	import Select from '$lib/components/ui/Select.svelte';
	import Switch from '$lib/components/ui/Switch.svelte';
	import Textarea from '$lib/components/ui/Textarea.svelte';
	import ChatDock from '$lib/components/work-type-chat-dock.svelte';

	// One work type's page (chief's archetype page, ported): the pending draft with its
	// node-level diff and the current/draft compare, the process graph with its version tabs,
	// the timeline — and this app's own controls (delivery default, processing, cluster config)
	// beneath, then the docked chat on the right.
	let { data }: { data: { detail: WorkTypeGraphDetail | null; type: WorkType | null; defaultModel: string | null; error: string | null } } =
		$props();

	let view = $state<'current' | 'draft'>('draft');
	let deciding = $state<'approve' | 'discard' | null>(null);
	let decisionNote = $state<{ ok: boolean; text: string } | null>(null);

	const detail = $derived(data.detail);
	const type = $derived(data.type);
	const draft = $derived(detail?.draft ?? null);
	const nextVersion = $derived((draft?.baseVersion ?? detail?.current?.version ?? 0) + 1);
	const isViewingPast = $derived(!!detail?.selected && !detail.selected.isCurrent);

	/** The diff list paints the newest change kind first; identical specs never reach a draft. */
	const changeLabel: Record<string, string> = {
		added: 'added',
		removed: 'removed',
		changed: 'changed',
		'edge-changed': 'edge'
	};

	// the controls (kept from this app's own work-type page, wired to the processor)
	let deliveryLevel = $state<string>('leave-local');
	let engine = $state<RunEngine>('zeroshot');
	let autoRun = $state(true);
	let autoConfirm = $state(true);
	let timeoutMinutes = $state(20);
	let configText = $state('');
	let busy = $state(false);
	let saveError = $state<string | null>(null);
	let saved = $state<string | null>(null);

	/** The type's pi model; '' is the inherit option — the settings' null. */
	let model = $state('');
	/** The app-wide default (piggybacked on the page GET) — the "Default (…)" label's source. */
	const settingsDefault = $derived(data.defaultModel);
	/** The picker's options: the models pi can run on this machine (the Agent tab's list). */
	let modelOptions = $state<{ id: string; available: boolean }[]>([]);

	$effect(() => {
		void api
			.agentModel()
			.then((out) => (modelOptions = out.models))
			.catch(() => {}); // read-only mode: the select keeps its Default option and the stored pick
	});

	$effect(() => {
		if (type) {
			deliveryLevel = type.settings.deliveryLevel;
			engine = type.settings.engine;
			autoRun = type.settings.autoRun;
			autoConfirm = type.settings.autoConfirm;
			timeoutMinutes = type.settings.timeoutMinutes;
			model = type.settings.model ?? '';
			configText = JSON.stringify(type.config, null, '\t');
		}
	});

	async function decide(kind: 'approve' | 'discard'): Promise<void> {
		if (!detail || !draft || deciding !== null) return;
		deciding = kind;
		decisionNote = null;
		try {
			await api.decideWorkTypeDraft(detail.slug, { draftId: draft.id, decision: kind });
			decisionNote = {
				ok: true,
				text:
					kind === 'approve'
						? `Approved — v${nextVersion} is now the active graph; queued items keep the version they were pinned with.`
						: 'Discarded — the current graph is unchanged.'
			};
		} catch (e) {
			decisionNote = { ok: false, text: e instanceof Error ? e.message : String(e) };
		} finally {
			deciding = null;
			await invalidateAll();
		}
	}

	async function openVersion(v: number): Promise<void> {
		if (!detail) return;
		await goto(resolve(`/work-types/${detail.slug}`) + `?v=${v}`, {
			invalidateAll: true,
			noScroll: true,
			keepFocus: true
		});
	}

	async function backToCurrent(): Promise<void> {
		if (!detail) return;
		await goto(resolve(`/work-types/${detail.slug}`), { invalidateAll: true, noScroll: true, keepFocus: true });
	}

	async function save(resetConfig = false): Promise<void> {
		if (!type) return;
		busy = true;
		saveError = null;
		saved = null;
		try {
			let config: unknown | undefined;
			if (resetConfig) config = undefined;
			else {
				try {
					config = JSON.parse(configText);
				} catch {
					saveError = 'the cluster config is not valid JSON';
					return;
				}
			}
			await api.saveWorkType(
				type.slug,
				{
					deliveryLevel,
					engine,
					autoRun,
					autoConfirm,
					timeoutMinutes,
					model: model === '' ? null : model,
					...(resetConfig ? { resetConfig: true } : { config })
				},
				{ fetch: globalThis.fetch }
			);
			saved = resetConfig ? 'Reset — the bundled config is back in charge.' : 'Saved.';
			await invalidateAll();
		} catch (e) {
			saveError = e instanceof Error ? e.message : String(e);
		} finally {
			busy = false;
		}
	}
</script>

<svelte:head>
	<title>{detail ? `${detail.label} · Work types` : 'Work type'} · monster.work</title>
</svelte:head>

{#if detail}
	<header class="page-head">
		<div class="title-row">
			<h1 class="page-title">{detail.label}</h1>
			{#if detail.current}
				<span class="chip st-active" title="The active graph version — new items queue against this one">
					<Icon name="git-branch" size={11} /> v{detail.current.version} active
				</span>
			{:else}
				<span class="chip unset">No active version</span>
			{/if}
			{#if draft}
				<span class="chip st-warn" title="A chat draft is waiting">v{nextVersion} draft pending</span>
			{/if}
		</div>
		<div class="page-sub">
			<span>{detail.description}</span>
			<Badge variant="tag" tone="neutral">{detail.key}</Badge>
		</div>
		<p class="note">Edits create a new version. Queued items keep the version they were pinned with.</p>
	</header>

	{#if decisionNote}
		{#if decisionNote.ok}
			<Alert variant="ok" role="status">
				<Icon name="check" size={14} strokeWidth={2} />&nbsp; {decisionNote.text}
			</Alert>
		{:else}
			<Alert variant="destructive" role="alert">
				<Icon name="triangle-alert" size={14} />&nbsp; {decisionNote.text}
			</Alert>
		{/if}
	{/if}

	{#if draft}
		<section class="card card-pad draft" id="draft" aria-labelledby="draft-title">
			<header class="panel-head">
				<div>
					<span class="kicker">Pending draft</span>
					<h2 class="panel-title" id="draft-title">
						Draft v{nextVersion}
						<span class="muted">— proposed against v{draft.baseVersion} · {timeAgo(draft.createdAt)}</span>
					</h2>
				</div>
				<span class="chip">
					<Icon name="layers" size={11} />
					{draft.diff.length}
					{draft.diff.length === 1 ? 'change' : 'changes'}
				</span>
			</header>

			<div class="compare">
				<div class="diff">
					<span class="kicker">Node-level changes</span>
					<ul class="diff-list">
						{#each draft.diff as d, i (i)}
							<li>
								<span class="chip diff-ch diff-{d.change}">{changeLabel[d.change] ?? d.change}</span>
								<span class="mono node">{d.node}</span>
								<span class="detail">{d.detail}</span>
							</li>
						{/each}
					</ul>
					<div class="compare-toggle" role="group" aria-label="Which graph to show">
						<button type="button" class="tab" class:active={view === 'current'} onclick={() => (view = 'current')}>
							Current v{draft.baseVersion}
						</button>
						<button type="button" class="tab" class:active={view === 'draft'} onclick={() => (view = 'draft')}>
							Draft v{nextVersion}
						</button>
					</div>
					<div
						class="diagram small"
						aria-label={view === 'draft' ? `Draft v${nextVersion}` : `Current v${draft.baseVersion}`}
					>
						{#if view === 'draft'}{@html detail.draftSvg}{:else}{@html detail.currentSvg}{/if}
					</div>
				</div>
				<div class="side">
					<span class="kicker">Decide</span>
					<Button class="wide" type="button" disabled={deciding !== null} onclick={() => decide('approve')}>
						<Icon name="check" size={14} strokeWidth={2} /> Approve — make v{nextVersion} active
					</Button>
					<Button
						variant="outline"
						class="wide"
						type="button"
						disabled={deciding !== null}
						onclick={() => decide('discard')}
					>
						<Icon name="x" size={13} strokeWidth={2} /> Discard
					</Button>
					<p class="muted small-text">
						Approving activates v{nextVersion} for new items. Queued items keep their pinned version.
					</p>
				</div>
			</div>
		</section>
	{/if}

	<section class="card card-pad graph" aria-labelledby="graph-title">
		<header class="panel-head">
			<div>
				<span class="kicker" id="graph-title">Process graph</span>
				<h2 class="panel-title">
					{#if detail.selected}
						v{detail.selected.version}{#if detail.selected.isCurrent}<span class="muted"> — active </span>{:else}<span
								class="muted"
							>
								— past version
							</span>{/if}
					{:else}
						No graph yet
					{/if}
				</h2>
			</div>
			<div class="tabs" role="group" aria-label="Render a version">
				{#each detail.versions as v (v.id)}
					<button
						type="button"
						class="tab"
						class:active={detail.selected?.id === v.id}
						onclick={() => openVersion(v.version)}
					>
						v{v.version}
					</button>
				{/each}
			</div>
		</header>
		{#if isViewingPast}
			<p class="notice">
				You are looking at past version v{detail.selected?.version}.
				<button type="button" class="link-btn" onclick={() => backToCurrent()}>Back to the active graph</button>.
			</p>
		{/if}
		{#if detail.errors.length > 0}
			<div class="notice error-notice" role="alert">
				<Icon name="triangle-alert" size={14} />
				<span>
					This stored graph does not pass validation:
					<ul class="error-list">
						{#each detail.errors as e (e)}
							<li>{e}</li>
						{/each}
					</ul>
				</span>
			</div>
		{/if}
		<div class="diagram big">
			{#if detail.selectedSvg}
				{@html detail.selectedSvg}
			{:else}
				<div class="empty">
					<Icon name="git-branch" size={28} strokeWidth={1.5} />
					<div class="empty-title">No graph yet</div>
					<div class="empty-sub">This work type has no process graph version.</div>
				</div>
			{/if}
		</div>
		<div class="node-list">
			<span class="kicker">Nodes · {detail.selectedNodes.length}</span>
			<div class="chips">
				{#each detail.selectedNodes as n (n.key)}
					<span class="chip" title={n.kind}><span class="kind">{n.kind}</span>{n.title}</span>
				{/each}
			</div>
		</div>
	</section>

	<section class="card card-pad timeline" aria-labelledby="timeline-title">
		<header class="panel-head">
			<div>
				<span class="kicker timeline-kicker" id="timeline-title"><Icon name="history" size={12} /> Versions</span>
				<h2 class="panel-title">Timeline <span class="muted">— v1 to v{detail.current?.version ?? 0}</span></h2>
			</div>
		</header>
		<ol class="versions">
			{#each [...detail.versions].reverse() as v (v.id)}
				<li class:active={v.id === detail.current?.id} class:selected={v.id === detail.selected?.id}>
					<button type="button" class="version" onclick={() => openVersion(v.version)}>
						<span class="mono vnum">v{v.version}</span>
						{#if v.id === detail.current?.id}<span class="chip st-active">active</span>{/if}
						<span class="kicker">{timeAgo(v.createdAt)}</span>
						<span class="note-text">{v.note ?? '(no note)'}</span>
					</button>
				</li>
			{/each}
		</ol>
	</section>

	{#if type}
		<section class="card card-pad processing" aria-labelledby="processing-title">
			<header class="panel-head">
				<div>
					<span class="kicker" id="processing-title">Controls</span>
					<h2 class="panel-title">Processing <span class="muted">— how this type is queued and run</span></h2>
				</div>
			</header>
			<div class="settings-grid">
				<label class="ui-field">
					<span class="ui-field-label">Delivery default</span>
					<Select bind:value={deliveryLevel} disabled={busy}>
						<option value="leave-local">leave local</option>
						<option value="push">push</option>
					</Select>
					<span class="ui-help">
						Applied when work of this type is queued and the person never chose a delivery level.
					</span>
				</label>
				<label class="ui-field">
					<span class="ui-field-label">Engine</span>
					<Select bind:value={engine} disabled={busy} aria-label="Run engine">
						<option value="zeroshot">zeroshot</option>
						<option value="pi">pi</option>
					</Select>
					<span class="ui-help">pi = native sessions, transcripts, resume; zeroshot = legacy CLI.</span>
				</label>
				<label class="ui-field">
					<span class="ui-field-label">Model</span>
					<Select bind:value={model} disabled={busy} aria-label="pi model">
						<option value="">Default ({settingsDefault ?? 'pi default'})</option>
						{#if model && !modelOptions.some((m) => m.id === model)}
							<option value={model}>{model} — stored, no credentials right now</option>
						{/if}
						{#each modelOptions as m (m.id)}
							<option value={m.id}>{m.id}</option>
						{/each}
					</Select>
					<span class="ui-help">
						{#if engine === 'zeroshot'}
							models apply to pi runs — this type runs on zeroshot
						{:else}
							The model this type's pi sessions run on; "Default" is the Agent tab's pick (Settings → Agent).
						{/if}
					</span>
				</label>
				<div class="ui-field">
					<span class="ui-field-label">Processor</span>
					<div class="switch-rows">
						<Switch bind:checked={autoRun} label="Auto-run" />
						<span class="ui-help">The processor starts a run as soon as an item of this type is queued.</span>
						<Switch bind:checked={autoConfirm} label="Auto-confirm" />
						<span class="ui-help">The processor accepts the classifier's proposal without asking you.</span>
					</div>
				</div>
				<label class="ui-field">
					<span class="ui-field-label">Run timeout</span>
					<div class="folder-row">
						<input
							class="ui-input"
							type="number"
							min="5"
							max="120"
							bind:value={timeoutMinutes}
							disabled={busy}
							aria-label="Run timeout in minutes"
						/>
						<span class="ui-help-inline">minutes</span>
					</div>
					<span class="ui-help">The rope one cluster gets for a run before it is stopped (5–120 minutes).</span>
				</label>
			</div>
		</section>

		<section class="card card-pad cluster" aria-labelledby="cluster-title">
			<header class="panel-head">
				<div>
					<span class="kicker" id="cluster-title">Cluster config</span>
					<h2 class="panel-title">
						The zeroshot recipe <Badge variant="tag" tone={type.configSource === 'override' ? 'warn' : 'neutral'}>
							{type.configSource === 'override' ? 'edited' : 'bundled'}
						</Badge>
					</h2>
				</div>
			</header>
			<Textarea
				variant="bare"
				class="ui-textarea-mono config-editor"
				bind:value={configText}
				rows={16}
				aria-label="Cluster config JSON"
			></Textarea>
			<span class="ui-help">
				Saved as the override in <code>~/.monster.work/profiles</code> — zeroshot reads it before the bundled copy.
			</span>
			<div class="inline cluster-actions">
				<Button type="button" disabled={busy} onclick={() => save(false)}>
					{busy ? 'Saving…' : 'Save changes'}
				</Button>
				<Button
					variant="outline"
					type="button"
					disabled={busy || type.configSource !== 'override'}
					onclick={() => save(true)}
				>
					Reset to bundled
				</Button>
				{#if saved}<span class="saved-note" role="status">{saved}</span>{/if}
				{#if saveError}<span class="saved-note error" role="alert">{saveError}</span>{/if}
			</div>
		</section>
	{/if}
	<PageRail label="Work type chat">
		<div class="rail">
			<ChatDock
				slug={detail.slug}
				messages={detail.messages}
				pending={draft ? { id: draft.id, baseVersion: draft.baseVersion } : null}
				{nextVersion}
			/>
		</div>
	</PageRail>
{:else}
	<header class="page-head">
		<span class="kicker">Work type</span>
		<h1 class="page-title">Work type</h1>
	</header>
	<Alert variant="destructive" role="alert">{data.error ?? 'This work type is unknown.'}</Alert>
{/if}

<style>
	.title-row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 10px;
	}
	.note {
		margin: 0;
		font-size: 12px;
		color: hsl(var(--muted-foreground));
	}
	.notice {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
		margin: 0 0 14px;
		font-size: 12px;
		color: hsl(var(--muted-foreground));
	}
	.link-btn {
		border: 0;
		background: none;
		padding: 0;
		font: inherit;
		font-size: 12px;
		color: hsl(var(--foreground));
		text-decoration: underline;
		cursor: pointer;
	}
	.error-notice {
		color: hsl(var(--destructive));
	}
	.error-list {
		margin: 4px 0 0;
		padding-left: 18px;
	}

	.card {
		margin: 0;
	}
	.panel-head {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 12px;
		margin-bottom: 12px;
	}
	.panel-title {
		margin: 4px 0 0;
		font-size: 14px;
		font-weight: 600;
	}
	.tabs {
		display: flex;
		flex-wrap: wrap;
		gap: 4px;
	}
	.tab {
		height: 24px; /* WCAG 2.5.8 minimum target */
		padding: 0 9px;
		border: 1px solid hsl(var(--border));
		border-radius: var(--radius-sm);
		background: hsl(var(--background));
		color: hsl(var(--muted-foreground));
		font-family: var(--font-mono);
		font-size: 11px;
		text-decoration: none;
		cursor: pointer;
	}
	.tab:hover {
		background: hsl(var(--secondary));
	}
	.tab.active {
		background: hsl(var(--primary));
		border-color: hsl(var(--primary));
		color: hsl(var(--primary-foreground));
	}

	/* the chips (status said with square bordered chips and mono type) */
	.chip {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		height: 20px;
		padding: 0 7px;
		border: 1px solid hsl(var(--border));
		border-radius: var(--radius-sm);
		font-family: var(--font-mono);
		font-size: 11px;
		white-space: nowrap;
	}
	.chip.unset {
		border: 1px dashed hsl(var(--border));
		background: transparent;
		color: hsl(var(--muted-foreground));
	}
	.st-warn {
		background: hsl(var(--card));
		border-color: hsl(var(--warn-dot));
		color: hsl(var(--warn-dot));
	}
	.st-active {
		background: hsl(var(--primary));
		border-color: hsl(var(--primary));
		color: hsl(var(--primary-foreground));
	}

	/* the draft panel */
	.draft {
		border-left: 3px solid hsl(var(--warn-dot));
	}
	.compare {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 220px;
		gap: 18px;
	}
	.diff {
		display: flex;
		flex-direction: column;
		gap: 10px;
		min-width: 0;
	}
	.diff-list {
		display: flex;
		flex-direction: column;
		gap: 6px;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.diff-list li {
		display: grid;
		grid-template-columns: 64px 130px 1fr;
		align-items: baseline;
		gap: 8px;
		font-size: 12px;
	}
	.diff-ch {
		justify-self: start;
	}
	.diff-added {
		background: hsl(var(--primary));
		color: hsl(var(--primary-foreground));
	}
	.diff-removed {
		background: transparent;
		border: 1px dashed hsl(var(--muted-foreground));
		color: hsl(var(--muted-foreground));
	}
	.diff-changed {
		background: hsl(var(--secondary));
		color: hsl(var(--foreground));
	}
	.diff-edge-changed {
		background: hsl(var(--card));
		border: 1px solid hsl(var(--border));
	}
	.diff-list .node {
		color: hsl(var(--foreground));
	}
	.detail {
		color: hsl(var(--muted-foreground));
		word-break: break-word;
	}
	.compare-toggle {
		display: flex;
		gap: 4px;
	}
	.side {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}
	.side :global(.wide) {
		width: 100%;
		justify-content: center;
	}
	.small-text {
		font-size: 11px;
	}

	/* the graph (pele renders through its own CSS variables — Midday zinc here) */
	.diagram {
		--pele-bg: transparent;
		--pele-fg: hsl(var(--foreground));
		--pele-muted: hsl(var(--muted-foreground));
		--pele-line: hsl(var(--muted-foreground));
		--pele-surface: hsl(var(--secondary));
		--pele-surface-alt: hsl(var(--border));
		--pele-border: hsl(var(--muted-foreground));
		--pele-accent: hsl(var(--foreground));
		--pele-radius: 4px;
		--pele-font: var(--font-sans);
		--pele-font-mono: var(--font-mono);
	}
	.diagram.big {
		display: flex;
		justify-content: center;
		overflow-x: auto;
		padding: 8px 0 4px;
	}
	.diagram.small {
		border: 1px solid hsl(var(--border));
		border-radius: var(--radius-sm);
		padding: 10px;
	}
	.node-list {
		display: flex;
		flex-direction: column;
		gap: 8px;
		margin-top: 12px;
		padding-top: 12px;
		border-top: 1px solid hsl(var(--border));
	}
	.chips {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
	}
	.kind {
		font-family: var(--font-mono);
		font-size: 9px;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: hsl(var(--muted-foreground));
		padding-right: 4px;
	}
	.empty {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 6px;
		padding: 32px 0;
		color: hsl(var(--muted-foreground));
	}
	.empty-title {
		font-size: 14px;
		font-weight: 600;
		color: hsl(var(--foreground));
	}
	.empty-sub {
		font-size: 12px;
	}

	/* the timeline */
	.versions {
		display: flex;
		flex-direction: column;
		gap: 6px;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.versions li {
		border: 1px solid hsl(var(--border));
		border-radius: var(--radius-sm);
	}
	.versions li.active {
		border-color: hsl(var(--foreground));
	}
	.versions li.selected {
		background: hsl(var(--secondary));
	}
	.version {
		display: grid;
		grid-template-columns: 36px auto auto 1fr;
		align-items: center;
		gap: 10px;
		width: 100%;
		padding: 8px 12px;
		border: 0;
		background: none;
		color: inherit;
		text-align: left;
		text-decoration: none;
		font-size: 12px;
		cursor: pointer;
	}
	.vnum {
		color: hsl(var(--foreground));
	}
	.note-text {
		color: hsl(var(--muted-foreground));
		white-space: pre-wrap;
		word-break: break-word;
	}
	.timeline-kicker {
		display: inline-flex;
		align-items: center;
		gap: 6px;
	}

	/* this app's own controls, beneath the graph */
	.settings-grid {
		display: flex;
		flex-direction: column;
		gap: 16px;
	}
	.switch-rows {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}
	.config-editor {
		font-size: 12px;
	}
	.cluster-actions {
		display: flex;
		align-items: center;
		gap: 10px;
		margin-top: 12px;
	}
	.saved-note {
		font-size: 12px;
		color: hsl(var(--muted-foreground));
	}
	.saved-note.error {
		color: hsl(var(--destructive));
	}

	@media (max-width: 1100px) {
		.compare {
			grid-template-columns: 1fr;
		}
	}
</style>
