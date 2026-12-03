<script lang="ts">
	import { api } from '$lib/client/api';
	import { profileLabel, statusLabel } from '$lib/client/format';
	import Alert from '$lib/components/ui/Alert.svelte';
	import Badge from '$lib/components/ui/Badge.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Card from '$lib/components/ui/Card.svelte';
	import { statusBadge } from '$lib/components/ui/tones';
	import type { BoardItem, WorkItemDetail } from '$lib/types';

	// The dependencies editor: the open items this one waits on. An item with unfinished targets
	// is never auto-started and reads as urgent (blocked); the inverse — who it holds up — is shown.
	let {
		item,
		open,
		onchange
	}: {
		item: WorkItemDetail;
		open: BoardItem[];
		onchange: (item: WorkItemDetail) => void;
	} = $props();

	let chosen = $state<string[]>([]);
	let lastKey = '';
	let busy = $state(false);
	let error = $state<string | null>(null);

	// Re-sync the checkboxes when the item's dependencies change — but not while a poll brings
	// the same list back and the person is mid-edit.
	$effect(() => {
		const key = item.blockedBy.join('|');
		if (key === lastKey) return;
		lastKey = key;
		chosen = key ? key.split('|') : [];
	});

	const dirty = $derived(chosen.join('|') !== item.blockedBy.join('|'));
	const known = $derived(new Map(open.map((i) => [i.publicId, i])));

	async function save() {
		busy = true;
		error = null;
		try {
			const r = await api.setBlockedBy(item.publicId, chosen);
			onchange(r.item);
		} catch (e) {
			error = e instanceof Error ? e.message : String(e);
		} finally {
			busy = false;
		}
	}
</script>

<Card kicker="Blocked by" compact aria-label="Dependencies">
	{#if open.length === 0 && item.blockedBy.length === 0}
		<p class="muted" style="margin:0">Nothing else is open — nothing to wait on.</p>
	{:else}
		<div class="dep-list">
			{#each item.blockedBy.filter((id) => !known.has(id)) as id (id)}
				<label class="dep">
					<input type="checkbox" class="ui-check" bind:group={chosen} value={id} />
					<span class="mono dep-slot">{id.slice(0, 8)}</span>
					<span class="muted dep-body">(not open any more)</span>
				</label>
			{/each}
			{#each open as other (other.publicId)}
				{@const badge = statusBadge(other.status)}
				<label class="dep">
					<input type="checkbox" class="ui-check" bind:group={chosen} value={other.publicId} />
					<Badge variant={badge.variant} tone={badge.tone} class="dep-slot">{statusLabel(other.status)}</Badge>
					<span class="dep-title">{other.title}</span>
					<span class="muted mono dep-meta">{profileLabel(other.profile)}</span>
				</label>
			{/each}
		</div>
		<div class="inline" style="margin-top:10px">
			<Button variant="outline" type="button" disabled={busy || !dirty} onclick={save}>
				{busy ? 'Saving…' : 'Save dependencies'}
			</Button>
			{#if dirty}<Button variant="outline" type="button" onclick={() => (chosen = [...item.blockedBy])}>
					Undo
				</Button>{/if}
		</div>
	{/if}
	{#if item.blocks.length > 0}
		<p class="muted" style="margin:12px 0 0;font-size:13px">
			Holds up {item.blocks.length === 1 ? 'one open item' : `${item.blocks.length} open items`} until it is done or closed.
		</p>
	{/if}
	{#if error}<Alert variant="destructive" role="alert" style="margin-top:10px">{error}</Alert>{/if}
</Card>
