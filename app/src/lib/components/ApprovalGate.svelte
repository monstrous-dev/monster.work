<script lang="ts">
	import { api } from '$lib/client/api';
	import { approvalPanel, DELIVERY_LABEL } from '$lib/client/format';
	import Alert from '$lib/components/ui/Alert.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Card from '$lib/components/ui/Card.svelte';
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
	<!-- the same anatomy as the outcome card (C4): kicker → the sentence → the one primary -->
	<Card class="gate" kicker="Approval gate" tone={panel.kind === 'delivery' ? 'ok' : 'warn'} aria-label="Approval gate">
		<div class="stack">
			<p class="gate-head">{panel.kind === 'delivery' ? `Delivery ${level} awaits your yes` : panel.headline}</p>
			<p class="muted" style="margin:0">{panel.detail}</p>
			<div class="inline">
				<Button type="button" disabled={busy !== null} onclick={approve}>
					{busy === 'approve' ? 'Delivering…' : 'Approve'}
				</Button>
				<Button variant="destructive-outline" type="button" disabled={busy !== null} onclick={reject}>
					{busy === 'reject' ? 'Rejecting…' : 'Reject'}
				</Button>
			</div>
			{#if error}
				<Alert variant="destructive" role="alert">{error}</Alert>
			{/if}
		</div>
	</Card>
{/if}
