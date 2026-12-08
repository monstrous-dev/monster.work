<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { api } from '$lib/client/api';
	import { timeAgo } from '$lib/client/format';
	import type { ProjectWithInsights } from '$lib/types';
	import Alert from '$lib/components/ui/Alert.svelte';
	import Badge from '$lib/components/ui/Badge.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import RegisterProjectModal from '$lib/components/RegisterProjectModal.svelte';
	import Table from '$lib/components/ui/Table.svelte';

	// The project registry: manage the folders work may target, and read each one's ledger facts.
	// Registration is the gate — intake, a classification pick and the Chief all refuse unregistered
	// folders, so this page is where "where does work happen" is decided.

	let { data }: { data: { projects: ProjectWithInsights[]; error: string | null } } = $props();

	let modalOpen = $state(false);
	let error = $derived(data.error);
	let busyId = $state<number | null>(null);

	/** The preview chip's start line per project (the workbench spec §11.7). Saved on change. */
	async function saveDev(id: number, command: string) {
		busyId = id;
		try {
			await api.updateProject(id, { devCommand: command.trim() || undefined });
			await invalidateAll();
		} catch (e) {
			error = e instanceof Error ? e.message : String(e);
		} finally {
			busyId = null;
		}
	}

	/** The OS folder dialog runs on the server machine — this one. Fills the path, and the name when empty. */
	async function remove(p: ProjectWithInsights) {
		if (!confirm(`Unregister "${p.name}"? Active work items keep running; new work cannot target it.`)) return;
		busyId = p.id;
		error = null;
		try {
			await api.deleteProject(p.id);
			await invalidateAll();
		} catch (err) {
			error = err instanceof Error ? err.message : String(err);
		} finally {
			busyId = null;
		}
	}
</script>

<svelte:head>
	<title>Projects · monster.work</title>
</svelte:head>

<div class="page">
	<header class="page-head">
		<div class="page-head-row">
			<div>
				<span class="kicker">Registry</span>
				<h1 class="page-title">Projects</h1>
				<div class="page-sub">
					<span>Work only happens in registered folders. Register one, then file against it anywhere.</span>
				</div>
			</div>
			<Button type="button" onclick={() => (modalOpen = true)}>
				<svg
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="1.75"
					stroke-linecap="round"
					stroke-linejoin="round"
					aria-hidden="true"
				>
					<path d="M5 12h14" /><path d="M12 5v14" />
				</svg>
				New project
			</Button>
		</div>
	</header>

	<RegisterProjectModal
		open={modalOpen}
		onclose={() => (modalOpen = false)}
		onregistered={async () => {
			modalOpen = false;
			await invalidateAll();
		}}
	/>

	{#if error}
		<Alert variant="destructive" role="alert">{error}</Alert>
	{/if}

	{#if data.projects.length === 0}
		<div class="page-sub">
			<span>No projects registered yet — use + New project above, then file work against it anywhere.</span>
		</div>
	{:else}
		<Table
			class="ui-table-compact"
			columns={['Project', 'Work', 'Runs', 'Last activity', 'Status', 'Actions']}
			caption="Registered projects with their insights"
		>
			{#each data.projects as p (p.id)}
				<tr>
					<td>
						<strong>{p.name}</strong>
						<span class="muted" title={p.path} style="display:block;font-size:12px">{p.path}</span>
						<span class="dev-row" style="display:block;margin-top:6px">
							<input
								class="dev-input mono"
								value={p.devCommand ?? ''}
								placeholder="npm run dev -- --port {'{{port}}'}"
								onchange={(e) => saveDev(p.id, e.currentTarget.value)}
								aria-label={`Dev command for ${p.name}`}
							/>
						</span>
					</td>
					<td>
						{p.activeItems} active · {p.totalItems} total
						{#if p.failedItems > 0}<span class="muted"> · {p.failedItems} failed</span>{/if}
					</td>
					<td>
						{p.runs} run{p.runs === 1 ? '' : 's'}
						{#if p.failedRuns > 0}<span class="muted"> · {p.failedRuns} failed</span>{/if}
					</td>
					<td>{p.lastActivity ? timeAgo(p.lastActivity) : '—'}</td>
					<td>
						{#if p.activeItems > 0}<Badge variant="tag" tone="warn">{p.activeItems} in flight</Badge>{:else}<span
								class="muted"
							>
								quiet
							</span>{/if}
					</td>
					<td>
						<Button variant="outline" size="sm" type="button" disabled={busyId !== null} onclick={() => remove(p)}>
							{busyId === p.id ? 'Removing…' : 'Unregister'}
						</Button>
					</td>
				</tr>
			{/each}
		</Table>
	{/if}
</div>
