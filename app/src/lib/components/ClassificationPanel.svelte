<script lang="ts">
	import { api } from '$lib/client/api';
	import { profileLabel, profileRecipe } from '$lib/client/format';
	import Alert from '$lib/components/ui/Alert.svelte';
	import Badge from '$lib/components/ui/Badge.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Card from '$lib/components/ui/Card.svelte';
	import Input from '$lib/components/ui/Input.svelte';
	import Select from '$lib/components/ui/Select.svelte';
	import Spinner from '$lib/components/ui/Spinner.svelte';
	import { ZEROSHOT_PROFILES, type WorkItemDetail, type ZeroshotProfile } from '$lib/types';

	// The classification step, while the item is captured or classifying (chief parity): what the
	// model proposed, a one-click Confirm, or a manual pick. Confirm queues the item for a run and is
	// the page's one figure while the item is unclassified — so the manual form replaces the
	// proposal's buttons instead of adding a second Confirm beside them.
	let { item, onchange }: { item: WorkItemDetail; onchange: (item: WorkItemDetail) => void } = $props();

	let picking = $state(false);
	let pickProfile = $state<ZeroshotProfile>('default');
	let pickTarget = $state('');
	let busy = $state(false);
	let rationaleOpen = $state(false);
	let error = $state<string | null>(null);

	const proposal = $derived(item.proposal);

	function manual() {
		picking = true;
		pickProfile = proposal?.profile ?? ((profileLabel(item.profile) as ZeroshotProfile) || 'default');
		pickTarget = proposal?.targetProject ?? item.targetProject ?? '';
	}

	const message = (e: unknown) => (e instanceof Error ? e.message : String(e));

	async function confirm(profile: ZeroshotProfile, target?: string) {
		busy = true;
		error = null;
		try {
			const r = await api.classify(item.publicId, { profile, targetProject: target || undefined });
			picking = false;
			onchange(r.item);
		} catch (e) {
			error = message(e);
		} finally {
			busy = false;
		}
	}

	async function propose() {
		busy = true;
		error = null;
		try {
			const r = await api.propose(item.publicId);
			onchange(r.item);
		} catch (e) {
			error = message(e);
		} finally {
			busy = false;
		}
	}
</script>

<Card kicker="Classification" class="panel" aria-label="Classification">
	{#if item.proposing}
		<p class="muted" style="margin:0;display:flex;align-items:center;gap:8px">
			<Spinner /> Classifying — a proposal is on its way.
		</p>
	{:else if proposal && proposal.profile}
		<div class="inline">
			<Badge variant="tag" tone="neutral">proposed</Badge>
			<strong>{proposal.profile}</strong>
			{#if proposal.targetProject}<span class="mono">→ {proposal.targetProject}</span>{:else}<span class="muted">
					→ no target project
				</span>{/if}
		</div>
		<p class="muted" style="margin:6px 0 0">{profileRecipe(proposal.profile)}</p>
		<!-- the rationale in one line (C1): the card no longer paraphrases the spec; the full words in the
		     title, a click unfolds them -->
		{#if proposal.rationale}
			<button
				type="button"
				class="muted rationale"
				class:is-open={rationaleOpen}
				title={proposal.rationale}
				aria-expanded={rationaleOpen}
				onclick={() => (rationaleOpen = !rationaleOpen)}
				onkeydown={(e) => {
					if (e.key === 'Enter' || e.key === ' ') {
						e.preventDefault();
						rationaleOpen = !rationaleOpen;
					}
				}}
			>
				{proposal.rationale}
			</button>
		{/if}
		{#if !picking}
			<div class="inline" style="margin-top:12px">
				<Button
					type="button"
					disabled={busy}
					onclick={() => confirm(proposal!.profile!, proposal!.targetProject ?? undefined)}
				>
					Confirm — queue for a run
				</Button>
				<Button variant="outline" type="button" disabled={busy} onclick={manual}>Pick manually</Button>
			</div>
		{/if}
	{:else if proposal}
		<div class="inline">
			<Badge variant="tag" tone="warn">needs a pick</Badge>
			<span>{proposal.error ?? 'The classifier could not settle this one.'}</span>
		</div>
	{:else}
		<p class="muted" style="margin:0">No proposal yet.</p>
		{#if item.lastRunNote}
			<div style="margin:8px 0 0"><Alert variant="warn">{item.lastRunNote}</Alert></div>
		{/if}
		<div class="inline" style="margin-top:10px">
			<!-- the one figure while nothing is proposed: ask for the classification; a manual pick is the quiet alternative -->
			<Button type="button" disabled={busy} onclick={propose}>Classify now</Button>
			<Button variant="outline" type="button" disabled={busy} onclick={manual}>Pick manually</Button>
		</div>
	{/if}

	{#if picking || (proposal && !proposal.profile)}
		<form
			class="pick"
			onsubmit={(e) => {
				e.preventDefault();
				confirm(pickProfile, pickTarget);
			}}
		>
			<span class="kicker">{proposal && !proposal.profile ? 'Your pick' : 'Pick manually'}</span>
			<div class="grid-2-col">
				<label class="ui-field">
					<span class="ui-field-label">Profile</span>
					<Select bind:value={pickProfile} disabled={busy}>
						{#each ZEROSHOT_PROFILES as name (name)}
							<option value={name}>{name}</option>
						{/each}
					</Select>
					<span class="ui-help">{profileRecipe(pickProfile)}</span>
				</label>
				<label class="ui-field">
					<span class="ui-field-label">Target project</span>
					<Input bind:value={pickTarget} placeholder="E:/path/to/repo" disabled={busy} />
					<span class="ui-help">Optional — the folder the cluster works in.</span>
				</label>
			</div>
			<div class="inline" style="margin-top:10px">
				<Button type="submit" disabled={busy}>{busy ? 'Confirming…' : 'Confirm — queue for a run'}</Button>
				{#if picking}<Button variant="outline" type="button" onclick={() => (picking = false)} disabled={busy}>
						Cancel
					</Button>{/if}
			</div>
		</form>
	{/if}

	{#if error}
		<Alert variant="destructive" role="alert" style="margin-top:12px">{error}</Alert>
	{/if}
</Card>
