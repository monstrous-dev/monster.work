<script lang="ts">
	import type { ComposerAttachments } from '$lib/client/composer-attachments.svelte';

	// The attachment strip a composer shows above its textarea: one chip per pasted image
	// (thumbnail + name), per @-picked file (path + name), per pasted text file. The × removes;
	// the strip only renders when something is attached.

	let {
		attachments,
		onremove
	}: {
		attachments: ComposerAttachments;
		onremove: () => void;
	} = $props();
</script>

{#if !attachments.isEmpty}
	<div class="attach-strip" role="list" aria-label="Attachments">
		{#each attachments.images as img, i (img.name + i)}
			<span class="chip" role="listitem">
				<img class="thumb" src={attachments.imageUrl(img)} alt={img.name} />
				<span class="chip-name" title={img.name}>{img.name}</span>
				<button
					class="chip-x"
					type="button"
					aria-label={`Remove attachment ${img.name}`}
					onclick={() => {
						attachments.removeImage(i);
						onremove();
					}}
				>
					×
				</button>
			</span>
		{/each}
		{#each attachments.files as f, i (f.abs)}
			<span class="chip" role="listitem">
				<svg class="chip-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
					<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
					<path d="M14 2v4a2 2 0 0 0 2 2h4" />
				</svg>
				<span class="chip-name" title={f.abs}>{f.path}</span>
				<button
					class="chip-x"
					type="button"
					aria-label={`Remove attachment ${f.path}`}
					onclick={() => {
						attachments.removeFile(i);
						onremove();
					}}
				>
					×
				</button>
			</span>
		{/each}
		{#each attachments.pasted as p, i (p.name + i)}
			<span class="chip" role="listitem">
				<svg class="chip-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
					<rect width="8" height="4" x="8" y="2" rx="1" />
					<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
				</svg>
				<span class="chip-name" title={`pasted: ${p.name}`}>{p.name}</span>
				<button
					class="chip-x"
					type="button"
					aria-label={`Remove attachment ${p.name}`}
					onclick={() => {
						attachments.removePasted(i);
						onremove();
					}}
				>
					×
				</button>
			</span>
		{/each}
	</div>
{/if}

<style>
	.attach-strip {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		padding: 0 2px 6px;
	}
	.chip {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		max-width: 260px;
		height: 26px;
		padding: 0 6px;
		background: hsl(var(--muted));
		border: 1px solid hsl(var(--border));
		border-radius: 7px;
		font-size: 12px;
	}
	.thumb {
		width: 18px;
		height: 18px;
		object-fit: cover;
		border-radius: 4px;
		border: 1px solid hsl(var(--border));
	}
	.chip-icon {
		width: 13px;
		height: 13px;
		flex: none;
		color: hsl(var(--muted-foreground));
	}
	.chip-name {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		color: hsl(var(--foreground));
	}
	.chip-x {
		flex: none;
		width: 16px;
		height: 16px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		border: none;
		background: none;
		padding: 0;
		border-radius: 4px;
		color: hsl(var(--muted-foreground));
		cursor: pointer;
		font-size: 13px;
		line-height: 1;
	}
	.chip-x:hover {
		background: hsl(var(--accent));
		color: hsl(var(--foreground));
	}
</style>
