<script lang="ts">
	import { api } from '$lib/client/api';
	import { approvalPanel, DELIVERY_LABEL } from '$lib/client/format';
	import type { WorkItemDetail } from '$lib/types';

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
</script>

{#if panel}
	<section class="card card-pad gate" class:delivery={panel.kind === 'delivery'} aria-label="Approval gate">
		<span class="kicker card-kicker">Approval gate</span>
		<h2 class="gate-head">{panel.kind === 'delivery' ? `Delivery ${level} awaits your yes` : panel.headline}</h2>
		<p class="muted" style="margin:6px 0 14px">{panel.detail}</p>
		<div class="inline">
			<button class="btn primary" type="button" disabled={busy !== null} onclick={approve}>
				{busy === 'approve' ? 'Delivering…' : 'Approve'}
			</button>
			<button class="btn danger" type="button" disabled={busy !== null} onclick={reject}>
				{busy === 'reject' ? 'Rejecting…' : 'Reject'}
			</button>
		</div>
		{#if error}<p class="notice error" role="alert" style="margin-top:12px">{error}</p>{/if}
	</section>
{/if}
