<script lang="ts">
	import { resolve } from '$app/paths';
	import { timeAgo } from '$lib/client/format';
	import type { WorkTypeCard } from '$lib/types';
	import Alert from '$lib/components/ui/Alert.svelte';
	import Icon from '$lib/components/ui/Icon.svelte';
	import Card from '$lib/components/ui/Card.svelte';
	import PageRail from '$lib/components/PageRail.svelte';

	// Work types — one card per work type (chief's archetype cards, ported): name, the active
	// graph version, its delivery default, how many items run it, and a badge when a chat draft
	// is waiting. Every type carries exactly one versioned process graph.
	let { data }: { data: { types: WorkTypeCard[]; error: string | null } } = $props();
</script>

<svelte:head>
	<title>Work types · monster.work</title>
</svelte:head>

<header class="page-head">
	<h1 class="page-title">Work types</h1>
</header>

{#if data.error}
	<Alert variant="destructive" role="alert">{data.error}</Alert>
{/if}

{#if data.types.length === 0}
	<div class="page-sub"><span>No work types — the zeroshot profiles are missing from the install.</span></div>
{:else}
	<ul class="cards">
		{#each data.types as t (t.key)}
			<li>
				<a class="card card-pad archetype" href={resolve(`/work-types/${t.slug}`)} title="Open {t.label}">
					<div class="head">
						<span class="rail-icon"><Icon name="workflow" size={16} /></span>
						<div class="titles">
							<span class="name">{t.label}</span>
							<span class="mono muted key">{t.slug}</span>
						</div>
						{#if t.pendingDraftId !== null}
							<span class="chip st-warn" title="A chat draft is waiting for a decision">draft pending</span>
						{:else if t.currentVersion !== null}
							<span class="chip st-active" title="The active graph version">
								<Icon name="git-branch" size={11} /> v{t.currentVersion}
							</span>
						{/if}
					</div>
					<p class="desc">{t.description}</p>
					<div class="facts">
						<span class="fact" title="Delivery default — applied when the person never chose a level">
							<Icon name="package" size={12} />
							{t.settings.deliveryLevel === 'leave-local' ? 'leave local' : t.settings.deliveryLevel}
						</span>
						<span class="fact" title="Items ever queued as this type, any graph version">
							<Icon name="layers" size={12} />
							{t.items}
							{t.items === 1 ? 'item' : 'items'}
						</span>
						<span class="fact muted">{t.versionCount} {t.versionCount === 1 ? 'version' : 'versions'}</span>
						<span class="fact muted" title="The cluster config this type runs with">
							config · {t.configSource === 'override' ? 'edited' : 'bundled'}
						</span>
						{#if t.settings.updatedAt}
							<span class="fact muted">updated {timeAgo(t.settings.updatedAt)}</span>
						{/if}
					</div>
				</a>
			</li>
		{/each}
	</ul>
{/if}

<PageRail label="Work types">
	<div class="rail">
		<Card kicker="Seed set" compact>
			<p class="muted">
				Each work type carries exactly one versioned process graph — edits go through the chat and land as a draft you
				approve; running work keeps the version it was queued with.
			</p>
		</Card>
	</div>
</PageRail>

<style>
	.cards {
		display: grid;
		/* min(320px, 100%): a 320px floor would overflow the phone canvas (rail + padding + 320 > 400) —
		   below 320px of room the tracks fall back to full width and the grid goes single-column */
		grid-template-columns: repeat(auto-fill, minmax(min(320px, 100%), 1fr));
		grid-auto-rows: 1fr;
		gap: 12px;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.archetype {
		/* equal height for every card, including a solo last row */
		min-height: 184px;
		display: flex;
		flex-direction: column;
		gap: 10px;
		color: inherit;
		text-decoration: none;
		transition: border-color 120ms ease;
	}
	.archetype:hover {
		border-color: hsl(var(--foreground));
	}
	.head {
		display: flex;
		align-items: center;
		gap: 10px;
	}
	.rail-icon {
		display: grid;
		place-items: center;
		width: 28px;
		height: 28px;
		border-radius: var(--radius-sm);
		background: hsl(var(--secondary));
		color: hsl(var(--muted-foreground));
		flex: none;
	}
	.titles {
		display: flex;
		flex-direction: column;
		gap: 1px;
		min-width: 0;
		flex: 1;
	}
	.name {
		font-size: 14px;
		font-weight: 600;
	}
	.key {
		font-size: 11px;
	}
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
	.desc {
		margin: 0;
		font-size: 12px;
		color: hsl(var(--muted-foreground));
	}
	.facts {
		display: flex;
		flex-wrap: wrap;
		gap: 6px 14px;
		font-size: 11px;
		color: hsl(var(--muted-foreground));
	}
	.fact {
		display: inline-flex;
		align-items: center;
		gap: 5px;
	}
</style>
