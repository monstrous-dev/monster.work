<script lang="ts">
	import Card from '$lib/components/ui/Card.svelte';
	import Badge from '$lib/components/ui/Badge.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Spinner from '$lib/components/ui/Spinner.svelte';
	import type { DirectSessionControl } from '$lib/client/direct-sessions.svelte';
	import type { RegisteredProject } from '$lib/types';

	// The rail's Sessions panel (direct mode): the workbench's top control bar moved into the
	// sidebar. Select a session from the list, rename it in place, start a new one or delete the
	// active one — the workbench itself draws only the transcript and the composer.

	let { ctl, project }: { ctl: DirectSessionControl; project: RegisteredProject } = $props();

	function submitRename(e: SubmitEvent) {
		e.preventDefault();
		ctl.rename();
	}

	function renameKeys(e: KeyboardEvent) {
		if (e.key === 'Escape') {
			e.preventDefault();
			ctl.cancelRename();
		}
	}
</script>

<Card kicker="Sessions" compact class="rail-sessions">
	{#snippet icon()}
		<svg
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="1.75"
			stroke-linecap="round"
			stroke-linejoin="round"
			aria-hidden="true"
		>
			<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
		</svg>
	{/snippet}
	{#snippet actions()}
		{#if ctl.connected}
			<Badge variant="tag">live</Badge>
		{:else if ctl.sessions.length > 0}
			<Spinner variant="dots" label="connecting" />
		{/if}
	{/snippet}

	<p class="rail-session-project mono" title={project.path}>{project.path}</p>

	{#if ctl.renaming}
		<form class="rail-session-rename" onsubmit={submitRename}>
			<input
				class="rail-session-input mono"
				bind:value={ctl.renameText}
				aria-label="Session title"
				onkeydown={renameKeys}
			/>
			<div class="rail-session-rename-actions">
				<Button size="sm" type="submit">Save</Button>
				<Button size="sm" variant="outline" type="button" onclick={() => ctl.cancelRename()}>Cancel</Button>
			</div>
		</form>
	{/if}

	{#if !ctl.ready}
		<p class="rail-session-empty">Loading sessions…</p>
	{:else if ctl.sessions.length === 0}
		<p class="rail-session-empty">No sessions yet for this project.</p>
		<Button type="button" onclick={() => ctl.newSession()}>Enable direct mode</Button>
	{:else}
		<ul class="rail-session-list" aria-label="Direct sessions">
			{#each ctl.sessions as s (s.key)}
				<li>
					<button
						type="button"
						class="rail-session-row"
						class:is-active={s.key === ctl.activeKey}
						aria-current={s.key === ctl.activeKey ? 'true' : undefined}
						onclick={() => ctl.select(s.key)}
					>
						<span class="rail-session-title">{s.title}</span>
						{#if s.key === ctl.activeKey && ctl.busy}
							<span class="rail-session-dot" aria-label="working"></span>
						{/if}
					</button>
				</li>
			{/each}
		</ul>
		<div class="rail-session-actions">
			<Button size="sm" variant="outline" type="button" onclick={() => ctl.newSession()}>+ New session</Button>
			<Button size="sm" variant="outline" type="button" onclick={() => ctl.startRename()} disabled={!ctl.activeKey}>
				Rename
			</Button>
			<Button size="sm" variant="outline" type="button" onclick={() => ctl.remove()} disabled={!ctl.activeKey}>
				Delete
			</Button>
		</div>
	{/if}
</Card>

<style>
	.rail-session-project {
		margin: 0 0 8px;
		font-size: 10.5px;
		color: hsl(var(--muted-foreground));
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		direction: rtl;
		text-align: left;
	}

	.rail-session-list {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
	}

	.rail-session-row {
		display: flex;
		align-items: center;
		gap: 8px;
		width: 100%;
		height: 30px;
		padding: 0 6px;
		border: 0;
		border-bottom: 1px solid hsl(var(--border));
		border-radius: 0;
		background: transparent;
		color: hsl(var(--muted-foreground));
		font: 400 13px/1.3 var(--font-sans);
		text-align: left;
		cursor: pointer;
		transition:
			background-color 0.15s,
			color 0.15s;
	}

	.rail-session-list li:last-child .rail-session-row {
		border-bottom: 0;
	}

	.rail-session-row:hover {
		background: hsl(var(--accent));
		color: hsl(var(--foreground));
	}

	.rail-session-row:focus-visible {
		outline: 2px solid hsl(var(--ring));
		outline-offset: -2px;
	}

	/* the active session is said by ink and weight alone, like the board's active row */
	.rail-session-row.is-active {
		color: hsl(var(--foreground));
		font-weight: 500;
	}

	.rail-session-title {
		flex: 1;
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.rail-session-dot {
		flex: none;
		width: 5px;
		height: 5px;
		border-radius: 1px;
		background: hsl(var(--foreground));
	}

	.rail-session-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		margin-top: 10px;
	}

	.rail-session-rename {
		display: grid;
		gap: 6px;
		margin-bottom: 8px;
	}

	.rail-session-input {
		width: 100%;
		border: 1px solid hsl(var(--border));
		border-radius: var(--radius-sm);
		background: hsl(var(--muted) / 0.4);
		padding: 5px 8px;
		font-size: 12px;
		color: hsl(var(--foreground));
	}

	.rail-session-rename-actions {
		display: flex;
		gap: 6px;
	}

	.rail-session-empty {
		margin: 0 0 10px;
		font-size: 12.5px;
		line-height: 1.45;
		color: hsl(var(--muted-foreground));
	}
</style>
