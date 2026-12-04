<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { api } from '$lib/client/api';
	import { DELIVERY_LABEL, EVENT_LABEL, profileLabel, statusLabel, timeAgo } from '$lib/client/format';
	import Alert from '$lib/components/ui/Alert.svelte';
	import { cleanProse } from '$lib/prose';
	import Badge from '$lib/components/ui/Badge.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Card from '$lib/components/ui/Card.svelte';
	import Select from '$lib/components/ui/Select.svelte';
	import Separator from '$lib/components/ui/Separator.svelte';
	import { eventTone, statusBadge } from '$lib/components/ui/tones';
	import ApprovalGate from '$lib/components/ApprovalGate.svelte';
	import ClassificationPanel from '$lib/components/ClassificationPanel.svelte';
	import Dependencies from '$lib/components/Dependencies.svelte';
	import RecapCard from '$lib/components/RecapCard.svelte';
	import RunLedger from '$lib/components/RunLedger.svelte';
	import { DELIVERY_LEVELS, type BoardItem, type DeliveryLevel, type WorkItemDetail } from '$lib/types';
	import ChatPanel from './ChatPanel.svelte';

	// The work page: what the item is, what it waits for, what its runs amounted to. The panels
	// come and go with the item's state — classification while captured/classifying, the approval
	// gate in review, the recap once a run settled. A poll follows the item while work is live
	// (and for a moment after, so the recap lands without a reload).

	let { data }: { data: { item: WorkItemDetail; open: BoardItem[] } } = $props();

	// Writable derived: the load's data is the base; an action or a poll overrides it, the next navigation resets it.
	let item = $derived(data.item);
	let error = $state<string | null>(null);
	let notice = $state<{ text: string; ok: boolean } | null>(null);
	let starting = $state(false);
	let deliveryBusy = $state(false);
	let dropBusy = $state(false);

	const running = $derived(item.status === 'running' || starting);
	const classifying = $derived(item.status === 'captured' || item.status === 'classifying');
	const settled = $derived(item.status === 'done' || item.status === 'dropped');

	// How the item's status reads in the header.
	const badge = $derived(statusBadge(item.status));

	const message = (e: unknown) => (e instanceof Error ? e.message : String(e));

	// POST /api/items/:id/run — spawns one zeroshot cluster; the ledger row exists before the child does.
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
	function changed(next: WorkItemDetail) {
		item = next;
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
				const fresh = await api.item(item.publicId, { pair: false });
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
</script>

<svelte:head>
	<title>{item.title} · monster.work</title>
</svelte:head>

<header class="page-head">
	<a class="crumb" href={resolve('/inbox')}>← Inbox</a>
	<span class="kicker">Work item</span>
	<h1 class="page-title">{item.title}</h1>
	<div class="page-sub">
		<Badge variant={badge.variant} tone={badge.tone}>{statusLabel(item.status)}</Badge>
		<Badge variant="outline" class="ui-mono">{profileLabel(item.profile)}</Badge>
		<Badge variant="outline" class="ui-mono">delivery · {DELIVERY_LABEL[item.deliveryLevel]}</Badge>
		{#if item.targetProject}<span class="mono" title={item.targetProject}>{item.targetProject.split(/[\\/]/).pop()}</span>{:else}<span class="muted">
				no target project
			</span>{/if}
		<span class="muted">· filed {timeAgo(item.createdAt)} · updated {timeAgo(item.updatedAt)}</span>
	</div>
</header>

{#if error || notice || (item.lastRunNote && !classifying)}
	<div class="stack" style="margin-bottom:16px">
		{#if error}<Alert variant="destructive" role="alert">{error}</Alert>{/if}
		{#if notice}<Alert variant="ok" role="status">{notice.text}</Alert>{/if}
		{#if item.lastRunNote && !classifying && cleanProse(item.lastRunNote)}<Alert>{cleanProse(item.lastRunNote)}</Alert>{/if}
	</div>
{/if}

<div class="grid-2">
	<section class="stack">
		<ApprovalGate {item} onchange={changed} onresult={result} />
		{#if classifying}
			<ClassificationPanel {item} onchange={changed} />
		{/if}
		<Card kicker="Spec">
			<div class="spec-prose">{item.spec}</div>
		</Card>
		{#if item.recap}
			<RecapCard recap={item.recap} />
		{/if}
		<RunLedger {item} onchange={changed} />
		<Card kicker="Conversation">
			<ChatPanel publicId={item.publicId} />
		</Card>
	</section>

	<aside class="stack">
		<Card kicker="Execute" compact>
			<Button type="button" onclick={run} disabled={running}>
				{item.status === 'running' ? 'A run is live' : starting ? 'Starting…' : 'Run with zeroshot'}
			</Button>
			<p class="muted" style="margin:10px 0 0;font-size:13px">
				One click starts a zeroshot cluster on this item's spec, with pi as the provider and a 20-minute ceiling. Zeroshot's own review
				gates and verdicts apply; the outcome lands in the run ledger and the feed.
			</p>
			<Separator style="margin-top:14px" />
			<label class="ui-field" style="margin-top:14px">
				<span class="ui-field-label">Delivery</span>
				<Select value={item.deliveryLevel} disabled={running || settled || deliveryBusy} onchange={setDelivery}>
					{#each DELIVERY_LEVELS as level (level)}
						<option value={level}>{DELIVERY_LABEL[level]}</option>
					{/each}
				</Select>
			</label>
			<p class="muted" style="margin:8px 0 0;font-size:13px">
				Leave local keeps the work in the project. Push, pull request and ship wait for your approval after a passing
				run.
			</p>
		</Card>

		<Dependencies {item} open={data.open} onchange={changed} />

		<Card kicker="Item" compact>
			<dl class="rows">
				<dt>Latest run id</dt>
				<dd>
					{#if item.runId}<span class="mono">{item.runId}</span>{:else}<span class="muted">—</span>{/if}
				</dd>
				<dt>Runs</dt>
				<dd class="ui-num">{item.runs.length}</dd>
				<dt>Updates</dt>
				<dd class="ui-num">
					{item.events.length}{#if item.unread}<span class="muted"> · unread</span>{/if}
				</dd>
				<dt>Filed</dt>
				<dd class="ui-num">{new Date(item.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</dd>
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

{#if item.events.length > 0}
	<Card kicker="Updates"  aria-label="Updates">
		<ul class="feed">
			{#each item.events as ev (ev.id)}
				<li>
					<Badge variant="tag" tone={eventTone(ev.kind)}>{EVENT_LABEL[ev.kind] ?? ev.kind}</Badge>
					<span>{cleanProse(ev.text) ?? (ev.kind === 'failed' ? 'the run failed — see the raw receipt in the run ledger' : ev.kind)}</span>
					<span class="muted mono ui-num">{timeAgo(ev.createdAt)}</span>
				</li>
			{/each}
		</ul>
	</Card>
{/if}
	</aside>
</div>




