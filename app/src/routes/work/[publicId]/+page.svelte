<script lang="ts">
	import { onMount } from 'svelte';
	import { base, resolve } from '$app/paths';
	import { goto } from '$app/navigation';
	import { api, chatStreamUrl, pairingToken } from '$lib/client/api';
	import {
		DELIVERY_LABEL,
		DELIVERY_WIRED,
		EVENT_LABEL,
		profileLabel,
		profileRecipe,
		statusLabel,
		timeAgo
	} from '$lib/client/format';
	import { nextActionFor } from '$lib/client/next-action';
	import PageRail from '$lib/components/PageRail.svelte';
	import { feedHeadline } from '$lib/prose';
	import { renderLite } from '$lib/client/markdown';
	import Alert from '$lib/components/ui/Alert.svelte';
	import Badge from '$lib/components/ui/Badge.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Card from '$lib/components/ui/Card.svelte';
	import Select from '$lib/components/ui/Select.svelte';
	import { eventTone, statusBadge } from '$lib/components/ui/tones';
	import ApprovalGate from '$lib/components/ApprovalGate.svelte';
	import ClassificationPanel from '$lib/components/ClassificationPanel.svelte';
	import Dependencies from '$lib/components/Dependencies.svelte';
	import OutcomeCard from '$lib/components/OutcomeCard.svelte';
	import DeliveredCard from '$lib/components/DeliveredCard.svelte';
	import Input from '$lib/components/ui/Input.svelte';
	import RecapCard from '$lib/components/RecapCard.svelte';
	import RunLedger from '$lib/components/RunLedger.svelte';
	import { type BoardItem, type ChatEvent, type DeliveryLevel, type WorkItemDetail } from '$lib/types';
	import ChatPanel from './ChatPanel.svelte';

	// The work page: what the item is, what it waits for, what its runs amounted to. The item's
	// status decides the ONE figure (nextActionFor): the classification's Confirm while it is
	// captured or classifying, the approval gate's Approve in review, the outcome card's Retry on
	// a failure, the Execute card's run while queued. The Execute card exists only for queued and
	// running (P1): elsewhere the action is the panel's, and a done item's "Run again" sits inside
	// the Item card — the gate is said once, by the chip and the panel. A poll follows the item
	// while work is live (and for a moment after, so the recap lands without a reload).

	let { data }: { data: { item: WorkItemDetail; open: BoardItem[] } } = $props();

	// Writable derived: the load's data is the base; an action or a poll overrides it, the next navigation resets it.
	let item = $derived(data.item);
	let error = $state<string | null>(null);
	let notice = $state<{ text: string; ok: boolean } | null>(null);
	let starting = $state(false);
	let deliveryBusy = $state(false);
	let dropBusy = $state(false);
	let chatBusy = $state(false);
	let note = $state('');
	let busyNote = $state(false);
	let noteError = $state<string | null>(null);

	async function addNote(e: SubmitEvent) {
		e.preventDefault();
		const text = note.trim();
		if (!text) return;
		busyNote = true;
		noteError = null;
		try {
			const r = await api.addNote(item.publicId, text);
			note = '';
			changed(r.item);
		} catch (err) {
			noteError = err instanceof Error ? err.message : String(err);
		} finally {
			busyNote = false;
		}
	}

	const next = $derived(nextActionFor(item));
	const running = $derived(item.status === 'running' || starting);
	const classifying = $derived(item.status === 'captured' || item.status === 'classifying');
	const settled = $derived(item.status === 'done' || item.status === 'dropped');
	/** The run whose sentence is the figure: the ledger keeps its row quiet. */
	const figureRunId = $derived(next.kind === 'retry' ? (item.latestRun?.id ?? null) : null);

	// How the item's status reads in the header.
	const badge = $derived(statusBadge(item.status));

	const message = (e: unknown) => (e instanceof Error ? e.message : String(e));

	// POST /api/items/:id/run — starts one run; the ledger row exists before the engine does.
	async function run() {
		starting = true;
		error = null;
		try {
			const r = await api.runItem(item.publicId);
			item = r.item;
		} catch (e) {
			error = message(e);
		} finally {
			starting = false;
		}
	}

	// POST /api/runs/:id/chat — fork the run's worker session into an app-owned chat and open it.
	async function openChat() {
		if (!item.latestRun) return;
		chatBusy = true;
		error = null;
		try {
			const r = await api.runChat(item.latestRun.id);
			await goto(`/chat/${r.key}`);
		} catch (e) {
			error = message(e);
		} finally {
			chatBusy = false;
		}
	}

	async function setDelivery(e: Event) {
		const level = (e.currentTarget as HTMLSelectElement).value as DeliveryLevel;
		deliveryBusy = true;
		error = null;
		try {
			item = (await api.setDelivery(item.publicId, level)).item;
			notice = { text: `Delivery set to ${DELIVERY_LABEL[level]}.`, ok: true };
		} catch (err) {
			error = message(err);
		} finally {
			deliveryBusy = false;
		}
	}

	async function drop() {
		if (!confirm('Close this item? It moves to the Inbox’s Closed tab; it can be read, not run.')) return;
		dropBusy = true;
		error = null;
		try {
			item = (await api.dropItem(item.publicId)).item;
		} catch (e) {
			error = message(e);
		} finally {
			dropBusy = false;
		}
	}

	/** A panel changed the item — it is the new truth. */
	function changed(nextItem: WorkItemDetail) {
		item = nextItem;
	}

	function result(text: string) {
		notice = { text, ok: true };
	}

	const LIVE_STATUSES = ['captured', 'classifying', 'queued', 'running'];
	const SETTLE_MS = 90_000;

	onMount(() => {
		let alive = true;
		let settleUntil = 0;
		let wasLive = false;
		const t = setInterval(async () => {
			if (document.visibilityState === 'hidden') return;
			const isLive = LIVE_STATUSES.includes(item.status);
			// The recap and the gate's note land a moment after the run settles — keep following for a while.
			if (!isLive && wasLive) settleUntil = Date.now() + SETTLE_MS;
			wasLive = isLive;
			if (!isLive && Date.now() > settleUntil) return;
			try {
				const fresh = await api.item(item.publicId, {});
				if (alive) item = fresh;
			} catch {
				/* the next tick retries */
			}
		}, 3000);
		return () => {
			alive = false;
			clearInterval(t);
		};
	});

	// ——— the live run tail (both engines, one stream) ———
	// While a run is live, the item's own SSE carries its output: the engine's log lines
	// bridge into run-log frames (emitRunLog → the item stream), so the tail is
	// engine-agnostic by construction. Subscribed only while the status says running — the
	// ChatPanel keeps its own connection for the conversation; this one feeds the Execute card's
	// tail. The newest TAIL_CAP lines render, quiet and auto-scrolling; the tail clears when the
	// run settles (the outcome card and the ledger take over from there).

	/** Newest-at-the-bottom tail cap. */
	const TAIL_CAP = 30;

	let liveLog = $state<string[]>([]);
	let liveTailEl = $state<HTMLElement | null>(null);
	/** The raw EventSource; deliberately non-reactive — closing it must not retrigger the effect. */
	let tailSource: EventSource | null = null;

	$effect(() => {
		const publicId = item.publicId;
		if (item.status !== 'running') {
			tailSource?.close();
			tailSource = null;
			liveLog = [];
			return;
		}
		const es = new EventSource(chatStreamUrl(publicId, { token: pairingToken() }));
		tailSource = es;
		es.onmessage = (e) => {
			try {
				const frame = JSON.parse(e.data) as ChatEvent;
				if (frame.type === 'run-log') liveLog = [...liveLog.slice(-(TAIL_CAP - 1)), frame.line];
				else if (frame.type === 'run') es.close(); // settled — the poll flips the card within one tick
			} catch {
				/* a malformed frame is dropped; the next one carries on */
			}
		};
		// A dropped stream reconnects by itself (EventSource); the poll tolerates the gap.
		return () => {
			es.close();
			if (tailSource === es) tailSource = null;
		};
	});

	// Keep the newest line in view as frames land.
	$effect(() => {
		void liveLog.length;
		liveTailEl?.scrollTo({ top: liveTailEl.scrollHeight });
	});
</script>

<svelte:head>
	<title>{item.title} · monster.work</title>
</svelte:head>

<header class="page-head">
	<h1 class="page-title">{item.title}</h1>
	<div class="page-sub">
		<Badge variant={badge.variant} tone={badge.tone}>{statusLabel(item.status)}</Badge>
		<span aria-label="Profile" title={profileRecipe(item.profile)}>
			<Badge variant="outline" class="ui-mono">{profileLabel(item.profile)}</Badge>
		</span>
		<Badge variant="outline" class="ui-mono">delivery · {DELIVERY_LABEL[item.deliveryLevel]}</Badge>
		{#if item.targetProject}<span class="mono" title={item.targetProject}>
				{item.targetProject.split(/[\\/]/).pop()}
			</span>{:else}<span class="muted"> no target project </span>{/if}
		<span class="muted">
			· filed {timeAgo(item.createdAt)} · updated {timeAgo(item.updatedAt)}{#if item.unread}
				· unread
			{/if}
		</span>
	</div>
	{#if item.latestRun}
		<div class="session-panel">
			<span class="session-panel-label">Open session</span>
			<span class="session-panel-actions">
				<Button variant="outline" size="sm" onclick={openChat} disabled={chatBusy}>
					{chatBusy ? 'Opening…' : 'Chat'}
				</Button>
			</span>
			<span class="muted session-panel-hint">
				the run's pi session — opens silently in the app; the chat continues the work
			</span>
		</div>
	{/if}
	{#if item.sfe && !settled}
		<div class="sfe-line" role="group" aria-label="Composition (SFE)">
			<span class="kicker">SFE</span>
			{#if item.sfe.surface}<Badge variant="outline" class="ui-mono">{item.sfe.surface.name}</Badge>{/if}
			{#if item.sfe.feature}<Badge variant="outline" class="ui-mono">{item.sfe.feature.name}</Badge>{/if}
			{#if item.sfe.entity}<Badge variant="outline" class="ui-mono">{item.sfe.entity.name}</Badge>{/if}
			<span class="muted">
				{item.sfe.source === 'tool'
					? 'auto-assigned by the SFE tool'
					: item.sfe.source === 'grill'
						? 'from grilling'
						: 'entered by hand'}
			</span>
		</div>
	{/if}
</header>

{#if error || notice}
	<div class="stack" style="margin-bottom:var(--sp-6)">
		{#if error}<Alert variant="destructive" role="alert">{error}</Alert>{/if}
		{#if notice}<Alert variant="ok" role="status">{notice.text}</Alert>{/if}
	</div>
{/if}

<section class="stack">
	<!-- the figure first: the outcome on a failure, the gate in review, the classification before a run -->
	{#if next.kind === 'retry'}
		<OutcomeCard {item} {starting} onrun={run} />
	{:else if item.status === 'done' && item.latestRun}
		<DeliveredCard {item} />
	{/if}
	{#if item.steeringNote}
		<!-- the workbench's steering chip (spec §11.5): honest words, always "the next run" -->
		<div class="steer-chip" role="status">
			<span>
				steering note applies at the next run: <span class="mono">
					{item.steeringNote.slice(0, 120)}{item.steeringNote.length > 120 ? '…' : ''}
				</span>
			</span>
			<Button
				size="sm"
				variant="link"
				type="button"
				onclick={async () => {
					const note = prompt('Steering note (replaces any pending one)', item.steeringNote ?? '');
					if (note) {
						await api.steer(item.publicId, { note });
						changed(await api.item(item.publicId));
					}
				}}
			>
				Edit
			</Button>
			<Button
				size="sm"
				variant="link"
				type="button"
				onclick={async () => {
					await api.steer(item.publicId, { clear: true });
					changed(await api.item(item.publicId));
				}}
			>
				Clear
			</Button>
		</div>
	{/if}
	<ApprovalGate {item} onchange={changed} onresult={result} />
	{#if classifying}
		<ClassificationPanel {item} onchange={changed} />
	{/if}
	<Card kicker="Spec">
		<!-- Advanced disclosure: the spec is reference, not headline — a summary header when the
		     walk is the story, full-open only while the spec itself is being shaped. -->
		<details class="spec-disclosure" open={classifying}>
			<summary>
				<span class="spec-summary-title">Goal, requirements &amp; criteria</span>
				<span class="muted spec-summary-hint">expand for the full spec</span>
			</summary>
			<div class="spec-prose lite">
				<!-- eslint-disable-next-line svelte/no-at-html-tags -- markdown-lite: escaped first, then a small safe grammar -->
				{@html renderLite(item.spec, base, (id) => (id === item.publicId ? item.title : null))}
			</div>
		</details>
	</Card>
	{#if item.recap}
		<!-- the recap stays folded on a failure too: the outcome card IS the summary — cause, impact,
		     next step — and the recap is the full evidence, one click away -->
		<RecapCard recap={item.recap} />
	{/if}
	<RunLedger {item} {figureRunId} onchange={changed} />
	<!-- the conversation owns its own card: one appears when there are messages, a single muted
		     line when there are none (P2) -->
	<ChatPanel publicId={item.publicId} workspaceRoot={item.targetProject} />
</section>

<PageRail label="Item actions and context">
	<div class="rail">
		<!-- Execute exists only where a run action lives here (P1): the run button while queued (the
		     figure), the live state while running. For every other status the card is not rendered —
		     the action is the panel's or the Item card's, and the chip already names the gate. -->
		{#if next.execute}
			<Card kicker="Execute" compact>
				{#if item.status === 'running'}
					<Badge variant="default">running</Badge>
					<p class="muted exec-line">{next.execute.line}</p>
					<pre
						class="live-tail"
						bind:this={liveTailEl}
						aria-label="Live run output"
						data-testid="live-tail">{liveLog.length ? liveLog.join('\n') : 'waiting for output…'}</pre>
				{:else}
					<Button type="button" onclick={run} disabled={starting}>
						{starting ? 'Starting…' : next.execute.label}
					</Button>
					<p class="muted exec-line">{next.execute.line}</p>
				{/if}
			</Card>
		{/if}

		{#if !settled}<Dependencies {item} open={data.open} onchange={changed} />{/if}

		<Card kicker="Item" compact>
			<dl class="rows">
				<!-- the ledger's id of the latest run (C2); with no run yet the row is simply not there -->
				{#if item.latestRun}
					<dt>Latest run id</dt>
					<dd>
						<span class="mono">#{item.latestRun.id}</span>{#if item.latestRun.runId}<span class="muted">
								· {item.latestRun.runId}
							</span>{/if}
					</dd>
				{/if}
				<dt>Runs</dt>
				<dd class="ui-num">{item.runs.length}</dd>
				<dt>Updates</dt>
				<!-- the unread fact lives in the head line; the panel counts events, it does not re-say it -->
				<dd class="ui-num">{item.events.length}</dd>
				<dt>Filed</dt>
				<dd class="ui-num">
					{new Date(item.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
				</dd>
				<!-- delivery is a property of the item, not an action: it lives here, beside the other facts -->
				<dt>Delivery</dt>
				<dd>
					<Select
						aria-label="Delivery level"
						value={item.deliveryLevel}
						disabled={running || settled || deliveryBusy}
						onchange={setDelivery}
					>
						{#each DELIVERY_WIRED as level (level)}
							<option value={level}>{DELIVERY_LABEL[level]}</option>
						{/each}
						{#if !DELIVERY_WIRED.includes(item.deliveryLevel)}
							<!-- a legacy/API-set stub level stays visible but cannot be chosen again -->
							<option value={item.deliveryLevel} disabled>
								{DELIVERY_LABEL[item.deliveryLevel]} — no adapter in this build
							</option>
						{/if}
					</Select>
					<span class="ui-help">
						Leave local keeps the work in the project. Push waits for your approval after a passing run, then commits
						and pushes to the project's upstream.
					</span>
				</dd>
				<!-- a done item's one action: another run from the same spec, inside the facts it belongs to -->
				{#if next.again}
					<dt>Run again</dt>
					<dd>
						<Button variant="outline" type="button" onclick={run} disabled={starting}>
							{starting ? 'Starting…' : 'Run again'}
						</Button>
						<span class="ui-help">Another run starts from the same spec.</span>
					</dd>
				{/if}
			</dl>
		</Card>

		<Card kicker="Close" compact>
			<Button
				variant="destructive-outline"
				type="button"
				onclick={drop}
				disabled={dropBusy || item.status === 'dropped' || item.status === 'running'}
			>
				{dropBusy ? 'Closing…' : 'Close item'}
			</Button>
			<p class="muted" style="margin:10px 0 0;font-size:13px">
				A closed item lives in the Inbox’s Closed tab — readable, never run.
			</p>
		</Card>

		{#if item.events.length > 0 || true}
			<Card kicker="Updates" aria-label="Updates">
				{#if item.events.length > 0}
				<ul class="feed">
					{#each item.events as ev (ev.id)}
						<li>
							<Badge variant="tag" tone={eventTone(ev.kind)}>{EVENT_LABEL[ev.kind] ?? ev.kind}</Badge>
							<span>{feedHeadline(ev.kind, ev.text)}</span>
							<span class="muted mono ui-num">{timeAgo(ev.createdAt)}</span>
						</li>
					{/each}
				</ul>
				{/if}
				<form class="inline note-form" onsubmit={addNote}>
					<Input bind:value={note} maxlength={2000} placeholder="Add a note — it lands in the feed" aria-label="Note" />
					<Button variant="outline" type="submit" disabled={busyNote || !note.trim()}>
						{busyNote ? 'Adding…' : 'Add note'}
					</Button>
				</form>
				{#if noteError}<Alert variant="destructive" role="alert">{noteError}</Alert>{/if}
			</Card>
		{/if}
	</div>
</PageRail>
