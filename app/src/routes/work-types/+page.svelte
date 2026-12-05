<script lang="ts">
	import { resolve } from '$app/paths';
	import { profileLabel, timeAgo } from '$lib/client/format';
	import type { WorkType } from '$lib/types';
	import Alert from '$lib/components/ui/Alert.svelte';
	import Badge from '$lib/components/ui/Badge.svelte';

	// Work types — one control surface per zeroshot profile: how that kind of work is processed
	// (cluster config, auto-run, auto-confirm) and how it is delivered (default delivery level).

	let { data }: { data: { types: WorkType[]; error: string | null } } = $props();
</script>

<svelte:head>
	<title>Work types · monster.work</title>
</svelte:head>

<div class="page">
	<header class="page-head">
		<span class="kicker">Processing</span>
		<h1 class="page-title">Work types</h1>
		<div class="page-sub">
			<span>
				Each type of work carries its own cluster recipe, delivery default and processor behavior. Open one to control
				it.
			</span>
		</div>
	</header>

	{#if data.error}
		<Alert variant="destructive" role="alert">{data.error}</Alert>
	{/if}

	{#if data.types.length === 0}
		<div class="page-sub"><span>No work types — the zeroshot profiles are missing from the install.</span></div>
	{:else}
		<ul class="type-cards">
			{#each data.types as t (t.key)}
				<li>
					<a class="type-card" href={resolve(`/work-types/${t.slug}`)} title="Open {t.label}">
						<div class="type-head">
							<span class="type-name">{t.label}</span>
							<Badge variant="tag" tone="neutral">{profileLabel(t.key)}</Badge>
						</div>
						<p class="type-desc">{t.description}</p>
						<div class="type-facts">
							<span>
								delivery · <strong>
									{t.settings.deliveryLevel === 'leave-local' ? 'leave local' : t.settings.deliveryLevel}
								</strong>
							</span>
							<span>{t.settings.autoRun ? 'auto-runs' : 'runs by hand'}</span>
							<span>{t.settings.autoConfirm ? 'auto-confirms' : 'you pick'}</span>
						</div>
						<div class="type-facts muted">
							<span>config · {t.configSource === 'override' ? 'edited' : 'bundled'}</span>
							<span>{t.items} item{t.items === 1 ? '' : 's'}</span>
							<span>updated {timeAgo(t.settings.updatedAt)}</span>
						</div>
					</a>
				</li>
			{/each}
		</ul>
	{/if}
</div>
