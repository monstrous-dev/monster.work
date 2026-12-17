<script lang="ts">
	import { api } from '$lib/client/api';
	import { approvalPanel, DELIVERY_LABEL } from '$lib/client/format';
	import Alert from '$lib/components/ui/Alert.svelte';
	import Badge from '$lib/components/ui/Badge.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Card from '$lib/components/ui/Card.svelte';
	import type { PiRunNodeOutcome, WorkItemDetail } from '$lib/types';

	// The approval gate (ADR-0008): when the item sits in review, this says what waits and takes
	// the yes or the no. Nothing leaves the machine before Approve.
	let {
		item,
		onchange,
		onresult
	}: {
		item: WorkItemDetail;
		onchange: (item: WorkItemDetail) => void;
		onresult: (message: string, ok: boolean) => void;
	} = $props();

	let busy = $state<'approve' | 'reject' | null>(null);
	let error = $state<string | null>(null);

	const panel = $derived(approvalPanel(item));

	async function approve() {
		busy = 'approve';
		error = null;
		try {
			const r = await api.approve(item.publicId);
			onchange(r.item);
			onresult(
				r.delivery
					? r.delivery.stub
						? `Approved — ${r.delivery.summary}`
						: `Delivered — ${r.delivery.summary}`
					: 'Approved.',
				true
			);
		} catch (e) {
			error = e instanceof Error ? e.message : String(e);
			// The item may have changed under the refusal (a failed delivery is noted on it).
			try {
				onchange(await api.item(item.publicId));
			} catch {
				/* the next poll catches up */
			}
		} finally {
			busy = null;
		}
	}

	async function reject() {
		if (!confirm('Reject? The item goes back to the queue; the processor will not run it again on its own.')) return;
		busy = 'reject';
		error = null;
		try {
			const r = await api.reject(item.publicId);
			onchange(r.item);
			onresult('Rejected — back in the queue.', true);
		} catch (e) {
			error = e instanceof Error ? e.message : String(e);
		} finally {
			busy = null;
		}
	}

	const level = $derived(DELIVERY_LABEL[item.deliveryLevel]);

	// The walk's evidence (te9 spec: work-item-approval-gate): per-node final verdicts in walk
	// sequence, deduped by key (the last occurrence is the outcome that routed), plus the repair
	// loop count when the walk cycled. Absent on legacy/failed receipts — the row omits itself.
	const evidence = $derived.by(() => {
		const nodes = (item.latestRun?.receipt?.nodes ?? []) as PiRunNodeOutcome[];
		if (nodes.length === 0) return null;
		const final = new Map<string, PiRunNodeOutcome>();
		let loops = 0;
		for (const n of nodes) {
			final.set(n.key, n);
			loops = Math.max(loops, n.loops ?? 0);
		}
		return { chips: [...final.values()], loops };
	});
</script>

{#if panel}
	<!-- te9-design-farm; spec: docs/design/spec/work-item-approval-gate.md — a sibling card in the
	     item stack: content height, evidence row bound to the decision row, never a full-bleed ground -->
	<Card class="gate-card" kicker="Approval gate" tone={panel.kind === 'delivery' ? 'ok' : 'warn'} aria-label="Approval gate">
		<p class="gate-head">{panel.kind === 'delivery' ? `Delivery ${level} awaits your yes` : panel.headline}</p>
		{#if panel.kind !== 'delivery' && evidence}
			<div class="gate-evidence" role="list" aria-label="Walk outcomes">
				{#each evidence.chips as n (n.key + n.verdict)}
					<span class="gate-chip" role="listitem">
						<span class="mono gate-chip-key">{n.key}</span>
						<Badge variant="tag" tone={n.verdict === 'PASS' ? 'ok' : 'danger'}>{n.verdict === 'PASS' ? 'PASS' : (n.exitCode !== undefined ? `exit ${n.exitCode}` : (n.verdict || 'done'))}</Badge>
					</span>
				{/each}
				{#if evidence.loops > 0}
					<span class="muted gate-chip-note">{evidence.loops} repair {evidence.loops === 1 ? 'loop' : 'loops'}</span>
				{/if}
			</div>
		{/if}
		<p class="muted" style="margin:0">{panel.detail}</p>
		<div class="inline">
			<Button type="button" disabled={busy !== null} onclick={approve}>
				{busy === 'approve' ? 'Delivering…' : 'Approve'}
			</Button>
			<Button variant="destructive-outline" type="button" disabled={busy !== null} onclick={reject}>
				{busy === 'reject' ? 'Rejecting…' : 'Reject'}
			</Button>
			{#if error}
				<Alert variant="destructive" role="alert">{error}</Alert>
			{/if}
		</div>
	</Card>
{/if}

<style>
	/* :global — the Card root renders in Card's own scope; these target its .gate-card class
	   page-wide, safe: the approval gate is the only .gate-card (full-screen tenants keep .gate
	   as a bare <main> hero and never render .gate-evidence) */
	:global(.gate-card .gate-evidence) {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 6px;
		margin: 0;
	}
	:global(.gate-card .gate-chip) {
		display: inline-flex;
		align-items: baseline;
		gap: 6px;
	}
	:global(.gate-card .gate-chip-key) {
		font-size: 12px;
		color: hsl(var(--muted-foreground));
	}
	:global(.gate-card .gate-chip-note) {
		font-size: 12px;
		margin-left: auto;
	}
</style>
