<script lang="ts">
	import type { SfeMap, SfeNode } from '$lib/types';
	import { timeAgo } from '$lib/client/format';

	// The project's SFE document (.monster/sfe.json), readable: the three node kinds with their
	// evidence, the link count, and the raw JSON in a disclosure — what the file actually holds.

	let {
		open,
		projectName,
		projectPath,
		map,
		loading,
		error,
		onclose
	}: {
		open: boolean;
		projectName: string;
		projectPath: string;
		map: SfeMap | null;
		loading: boolean;
		error: string | null;
		onclose: () => void;
	} = $props();

	const kinds: Array<{ kind: SfeNode['kind']; label: string }> = [
		{ kind: 'surface', label: 'Surfaces' },
		{ kind: 'feature', label: 'Core features' },
		{ kind: 'entity', label: 'Entities' }
	];

	function nodesOf(kind: SfeNode['kind']) {
		return (map?.nodes ?? []).filter((n) => n.kind === kind);
	}
</script>

<svelte:window
	onkeydown={(e) => {
		if (open && e.key === 'Escape') onclose();
	}}
/>

{#if open}
	<div class="ui-overlay" role="presentation" onclick={onclose} aria-hidden="true"></div>
	<div class="ui-dialog sfe-map-dialog" role="dialog" aria-modal="true" aria-label={`SFE document — ${projectName}`}>
		<header class="sfe-doc-head">
			<div>
				<span class="kicker">SFE document · .monster/sfe.json</span>
				<h2 class="sfe-doc-title">{projectName}</h2>
				<p class="sfe-doc-path mono" title={projectPath}>{projectPath}</p>
			</div>
			<button type="button" class="sfe-doc-x" onclick={onclose} aria-label="Close SFE document">
				<svg
					viewBox="0 0 24 24"
					width="14"
					height="14"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					aria-hidden="true"
				>
					<path d="M18 6 6 18M6 6l12 12" />
				</svg>
			</button>
		</header>

		{#if loading}
			<p class="muted sfe-doc-note">Reading the project's SFE document…</p>
		{:else if error}
			<p class="sfe-doc-error" role="alert">{error}</p>
		{:else if map}
			<div class="sfe-doc-meta">
				<span>Scanned {timeAgo(map.generatedAt)}</span>
				<span class="muted">·</span>
				<span>{map.stats.surfaces} surfaces · {map.stats.features} core features · {map.stats.entities} entities</span>
				<span class="muted">·</span>
				<span>{map.links.length} link{map.links.length === 1 ? '' : 's'}</span>
				<span class="muted">·</span>
				<span>{map.durationMs} ms</span>
				{#if map.stats.truncated}<span class="muted">· truncated</span>{/if}
			</div>

			<div class="sfe-doc-grid">
				{#each kinds as k (k.kind)}
					{@const nodes = nodesOf(k.kind)}
					<section class="sfe-doc-section" aria-label={k.label}>
						<div class="sfe-doc-section-head">
							<span class="kicker">{k.label}</span>
							<span class="ui-mono muted">{nodes.length}</span>
						</div>
						{#if nodes.length === 0}
							<p class="muted sfe-doc-none">None detected.</p>
						{:else}
							<ul class="sfe-doc-list">
								{#each nodes as n (n.id)}
									<li>
										<span class="sfe-doc-name">{n.name}</span>
										<span class="sfe-doc-summary">{n.summary}</span>
										{#if n.paths.length > 0}
											<span class="sfe-doc-paths mono">
												{n.paths.slice(0, 3).join(' · ')}{n.paths.length > 3 ? ' …' : ''}
											</span>
										{/if}
									</li>
								{/each}
							</ul>
						{/if}
					</section>
				{/each}
			</div>

			<details class="sfe-doc-raw">
				<summary>Raw JSON</summary>
				<pre>{JSON.stringify(map, null, 2)}</pre>
			</details>
		{:else}
			<p class="muted sfe-doc-note">No SFE document yet for this project — run a scan once the SFE tool is on.</p>
		{/if}
	</div>
{/if}

<style>
	.sfe-map-dialog {
		width: min(860px, calc(100vw - 32px));
		max-height: min(84vh, 820px);
		overflow: auto;
		display: grid;
		gap: var(--sp-4);
	}
	.sfe-doc-head {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: var(--sp-4);
	}
	.sfe-doc-title {
		margin: 2px 0 0;
		font-size: 17px;
		font-weight: 600;
	}
	.sfe-doc-path {
		margin: 2px 0 0;
		font-size: 11.5px;
		color: hsl(var(--muted-foreground));
		word-break: break-all;
	}
	.sfe-doc-x {
		display: grid;
		place-items: center;
		flex: none;
		width: 26px;
		height: 26px;
		border: 0;
		border-radius: var(--radius-sm);
		background: none;
		color: hsl(var(--muted-foreground));
		cursor: pointer;
	}
	.sfe-doc-x:hover {
		background: hsl(var(--accent));
		color: hsl(var(--foreground));
	}
	.sfe-doc-meta {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 8px;
		font-size: 12px;
		color: hsl(var(--foreground));
	}
	.sfe-doc-grid {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: var(--sp-4);
	}
	.sfe-doc-section {
		min-width: 0;
	}
	.sfe-doc-section-head {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 8px;
		padding-bottom: 6px;
		border-bottom: 1px solid hsl(var(--border));
	}
	.sfe-doc-list {
		list-style: none;
		margin: 6px 0 0;
		padding: 0;
		display: grid;
		gap: 7px;
	}
	.sfe-doc-list li {
		display: grid;
		gap: 1px;
		min-width: 0;
	}
	.sfe-doc-name {
		font-size: 12.5px;
		font-weight: 500;
	}
	.sfe-doc-summary {
		font-size: 11.5px;
		line-height: 1.4;
		color: hsl(var(--muted-foreground));
	}
	.sfe-doc-paths {
		font-size: 10.5px;
		color: hsl(var(--muted-foreground));
		word-break: break-word;
	}
	.sfe-doc-none,
	.sfe-doc-note {
		margin: 6px 0 0;
		font-size: 12px;
	}
	.sfe-doc-error {
		margin: 0;
		font-size: 12.5px;
		color: hsl(var(--destructive));
	}
	.sfe-doc-raw summary {
		cursor: pointer;
		font-size: 12px;
		color: hsl(var(--muted-foreground));
	}
	.sfe-doc-raw pre {
		margin: 8px 0 0;
		padding: 10px;
		max-height: 260px;
		overflow: auto;
		border: 1px solid hsl(var(--border));
		border-radius: var(--radius-sm);
		background: hsl(var(--accent) / 0.4);
		font-family: var(--font-mono);
		font-size: 11px;
		line-height: 1.5;
	}
	@media (max-width: 720px) {
		.sfe-doc-grid {
			grid-template-columns: 1fr;
		}
	}
</style>
