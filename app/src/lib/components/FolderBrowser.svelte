<script lang="ts">
	import { onMount } from 'svelte';
	import Button from '$lib/components/ui/Button.svelte';

	// Icons are inline (monster.work's convention — no icon dependency): chevron, up-arrow,
	// folder, drive and a spinner, drawn at 14px.
	const ICON = {
		chevron: 'M9 18l6-6-6-6',
		up: 'M9 14 4 9l5-5M4 9h11a5 5 0 0 1 0 10h-3',
		folder:
			'M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z',
		drive:
			'M22 12H2M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z',
		loader: 'M21 12a9 9 0 1 1-6.219-8.56'
	};

	// The in-app folder browser (the registry's Browse…). It is a listing, not an OS dialog: one
	// request per folder, rendered immediately — the same window, the same speed, no PowerShell
	// cold start and nothing hiding behind the browser. Folders only; the person picks one and the
	// absolute path goes back to the form.

	interface Entry {
		name: string;
		path: string;
	}
	interface Listing {
		path: string;
		parent: string | null;
		crumbs: Array<{ label: string; path: string }>;
		entries: Entry[];
		isRoot: boolean;
		start?: string;
	}

	let {
		open = false,
		initial = '',
		onpick,
		onclose
	}: {
		open?: boolean;
		initial?: string;
		onpick: (path: string) => void;
		onclose: () => void;
	} = $props();

	let listing = $state<Listing | null>(null);
	let loading = $state(false);
	let failure = $state<string | null>(null);
	/** The folder the person is standing in — what "Use this folder" chooses. */
	let current = $state('');

	async function load(dir: string) {
		loading = true;
		failure = null;
		try {
			const res = await fetch(`/api/projects/browse?path=${encodeURIComponent(dir)}`, {
				headers: { accept: 'application/json' }
			});
			const body = (await res.json().catch(() => ({}))) as Listing & { error?: string };
			if (!res.ok) throw new Error(body.error ?? `could not read that folder (${res.status})`);
			listing = body;
			current = body.path;
		} catch (e) {
			failure = e instanceof Error ? e.message : String(e);
		} finally {
			loading = false;
		}
	}

	onMount(() => {
		void load(initial);
	});

	$effect(() => {
		// reopen at the given folder when the dialog is reopened with a new starting point
		if (open && initial && listing === null) void load(initial);
	});
</script>

<div class="fb">
	<div class="fb-bar">
		<button
			type="button"
			class="fb-up"
			disabled={!listing || listing.parent === null}
			onclick={() => listing?.parent && load(listing.parent)}
			title="Up one folder"
			aria-label="Up one folder"
		>
			<svg
				viewBox="0 0 24 24"
				width="14"
				height="14"
				fill="none"
				stroke="currentColor"
				stroke-width="2"
				stroke-linecap="round"
				stroke-linejoin="round"
				aria-hidden="true"
			>
				<path d={ICON.up} />
			</svg>
		</button>
		<nav class="fb-crumbs" aria-label="Current folder">
			{#if listing?.isRoot}
				<span class="fb-crumb is-here">This computer</span>
			{:else}
				{#each listing?.crumbs ?? [] as crumb, i (crumb.path)}
					{#if i > 0}<svg
							class="fb-sep"
							viewBox="0 0 24 24"
							width="12"
							height="12"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
							stroke-linecap="round"
							stroke-linejoin="round"
							aria-hidden="true"
						>
							<path d={ICON.chevron} />
						</svg>{/if}
					<button type="button" class="fb-crumb" onclick={() => load(crumb.path)}>
						{crumb.label}
					</button>
				{/each}
			{/if}
		</nav>
	</div>

	<div class="fb-list" role="listbox" aria-label="Folders">
		{#if loading && !listing}
			<p class="fb-note">
				<svg
					class="fb-spin"
					viewBox="0 0 24 24"
					width="13"
					height="13"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					aria-hidden="true"
				>
					<path d={ICON.loader} />
				</svg>
				Reading…
			</p>
		{:else if failure}
			<p class="fb-note is-bad">{failure}</p>
		{:else if listing && listing.entries.length === 0}
			<p class="fb-note">No folders inside this one — you can still pick it.</p>
		{:else}
			{#each listing?.entries ?? [] as entry (entry.path)}
				<button
					type="button"
					class="fb-row"
					role="option"
					aria-selected="false"
					ondblclick={() => load(entry.path)}
					onclick={() => {
						current = entry.path;
					}}
					title={entry.path}
				>
					<svg
						viewBox="0 0 24 24"
						width="14"
						height="14"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
						aria-hidden="true"
					>
						<path d={listing?.isRoot ? ICON.drive : ICON.folder} />
					</svg>
					<span class="fb-name">{entry.name}</span>
				</button>
			{/each}
		{/if}
	</div>

	<div class="fb-foot">
		<span class="fb-where mono" title={current || 'This computer'}>{current || 'This computer'}</span>
		<div class="fb-actions">
			<Button variant="ghost" type="button" onclick={onclose}>Cancel</Button>
			<Button
				variant="default"
				type="button"
				disabled={!current || loading}
				onclick={() => {
					if (current) onpick(current);
				}}
			>
				Use this folder
			</Button>
		</div>
	</div>
</div>

<style>
	.fb {
		display: grid;
		grid-template-rows: auto minmax(0, 1fr) auto;
		min-height: 0;
		border: 1px solid hsl(var(--border));
		border-radius: var(--radius);
		background: hsl(var(--background));
	}
	.fb-bar {
		display: flex;
		align-items: center;
		gap: 6px;
		padding: 6px 8px;
		border-bottom: 1px solid hsl(var(--border));
	}
	.fb-up {
		display: grid;
		place-items: center;
		width: 24px;
		height: 24px;
		flex: none;
		border: 0;
		border-radius: var(--radius-sm);
		background: none;
		color: hsl(var(--muted-foreground));
		cursor: pointer;
	}
	.fb-up:hover:not(:disabled) {
		background: hsl(var(--accent));
		color: hsl(var(--foreground));
	}
	.fb-up:disabled {
		opacity: 0.4;
		cursor: default;
	}
	.fb-crumbs {
		display: flex;
		align-items: center;
		gap: 2px;
		min-width: 0;
		overflow-x: auto;
		white-space: nowrap;
		scrollbar-width: thin;
	}
	.fb-crumb {
		border: 0;
		background: none;
		padding: 2px 4px;
		border-radius: var(--radius-sm);
		color: hsl(var(--muted-foreground));
		font-size: 12px;
		cursor: pointer;
	}
	.fb-crumb:hover {
		color: hsl(var(--foreground));
		background: hsl(var(--accent));
	}
	.fb-crumb.is-here {
		color: hsl(var(--foreground));
		cursor: default;
	}
	.fb-sep {
		color: hsl(var(--muted-foreground));
		opacity: 0.6;
	}
	.fb-list {
		overflow-y: auto;
		min-height: 160px;
		max-height: 260px;
		padding: 4px;
		scrollbar-width: thin;
	}
	.fb-row {
		display: flex;
		align-items: center;
		gap: 8px;
		width: 100%;
		padding: 6px 8px;
		border: 0;
		border-radius: var(--radius-sm);
		background: none;
		color: hsl(var(--foreground));
		font-size: 13px;
		text-align: left;
		cursor: pointer;
	}
	.fb-row:hover {
		background: hsl(var(--accent));
	}
	.fb-row :global(svg) {
		flex: none;
		color: var(--tag);
	}
	.fb-name {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.fb-note {
		display: flex;
		align-items: center;
		gap: 6px;
		margin: 10px;
		font-size: 12px;
		color: hsl(var(--muted-foreground));
	}
	.fb-note.is-bad {
		color: hsl(var(--destructive));
	}
	.fb-spin {
		animation: fb-spin 0.9s linear infinite;
	}
	@keyframes fb-spin {
		to {
			transform: rotate(360deg);
		}
	}
	.fb-foot {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 10px;
		padding: 8px;
		border-top: 1px solid hsl(var(--border));
	}
	.fb-where {
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-size: 11px;
		color: hsl(var(--muted-foreground));
	}
	.fb-actions {
		display: flex;
		gap: 6px;
		flex: none;
	}
</style>
