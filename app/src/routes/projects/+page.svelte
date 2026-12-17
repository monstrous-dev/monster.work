<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { api } from '$lib/client/api';
	import { timeAgo } from '$lib/client/format';
	import type { ProjectWithInsights, SfeMap } from '$lib/types';
	import Alert from '$lib/components/ui/Alert.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Card from '$lib/components/ui/Card.svelte';
	import RegisterProjectModal from '$lib/components/RegisterProjectModal.svelte';
	import ConfirmDialog from '$lib/components/ui/ConfirmDialog.svelte';
	import Spinner from '$lib/components/ui/Spinner.svelte';
	import Table from '$lib/components/ui/Table.svelte';
	import PageRail from '$lib/components/PageRail.svelte';
	import SfeMapDialog from '$lib/components/SfeMapDialog.svelte';

	// The project registry: manage the folders work may target, and read each one's ledger facts.
	// Registration is the gate — intake, a classification pick and the Chief all refuse unregistered
	// folders, so this page is where "where does work happens" is decided. The table stays lean —
	// identity, counts, activity, map presence — and a selected row drives the sidebar: run the
	// SFE, open the composition document, and the danger zone that unregisters the folder.

	let { data }: { data: { projects: ProjectWithInsights[]; sfeEnabled?: boolean; error: string | null } } = $props();

	const sfeEnabled = $derived(data.sfeEnabled ?? false);
	let modalOpen = $state(false);
	let error = $derived(data.error);
	let scanBusyId = $state<number | null>(null);
	let notice = $state<{ text: string; ok: boolean } | null>(null);

	// The SFE document dialog, fed by the sidebar's open-SFE control.
	let mapOpen = $state(false);
	let mapProject = $state<ProjectWithInsights | null>(null);
	let mapData = $state<SfeMap | null>(null);
	let mapLoading = $state(false);
	let mapError = $state<string | null>(null);

	// Row selection is the sidebar's state. After an unregister the id is gone from the ledger,
	// so `selected` falls back to null and the rail shows the plain registry note again.
	let selectedId = $state<number | null>(null);
	const selected = $derived(data.projects.find((p) => p.id === selectedId) ?? null);

	function select(p: ProjectWithInsights) {
		selectedId = p.id;
	}

	function onRowKeydown(e: KeyboardEvent, p: ProjectWithInsights) {
		if (e.key === 'Enter' || e.key === ' ') {
			e.preventDefault();
			select(p);
		}
	}

	const message = (e: unknown) => (e instanceof Error ? e.message : String(e));
	const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

	/** Queue a background SFE scan for a project, then follow the job so the sidebar updates itself. */
	async function runSfe(p: ProjectWithInsights) {
		scanBusyId = p.id;
		notice = null;
		try {
			const before = p.sfe?.generatedAt ?? null;
			await api.scanProjectSfe(p.id);
			let completed = false;
			const deadline = Date.now() + 45_000;
			while (Date.now() < deadline) {
				await sleep(650);
				const s = await api.projectSfe(p.id);
				const job = s.job;
				if (job?.status === 'failed') throw new Error(job.error ?? 'SFE scan failed');
				if (job?.status === 'done') {
					const sum = s.summary;
					notice = {
						text: `SFE map updated for ${p.name} in ${job.durationMs ?? 0} ms — ${sum.surfaces} surfaces · ${sum.features} core features · ${sum.entities} entities.`,
						ok: true
					};
					completed = true;
					break;
				}
				if (!job && s.summary.generatedAt && s.summary.generatedAt !== before) {
					const sum = s.summary;
					notice = {
						text: `SFE map updated for ${p.name} — ${sum.surfaces} surfaces · ${sum.features} core features · ${sum.entities} entities.`,
						ok: true
					};
					completed = true;
					break;
				}
			}
			if (!completed) {
				notice = {
					text: `SFE scan for ${p.name} is still running in the background — the sidebar will notify you when it is done.`,
					ok: true
				};
			}
			await invalidateAll();
		} catch (e) {
			notice = { text: message(e), ok: false };
		} finally {
			scanBusyId = null;
		}
	}

	/** Read and show the project's `.monster/sfe.json` document. */
	async function viewMap(p: ProjectWithInsights) {
		mapProject = p;
		mapOpen = true;
		mapLoading = true;
		mapError = null;
		mapData = null;
		try {
			const r = await api.projectSfe(p.id);
			mapData = r.map;
			if (!r.map) mapError = 'No SFE document yet for this project — run a scan first.';
		} catch (e) {
			mapError = message(e);
		} finally {
			mapLoading = false;
		}
	}

	/** Unregister opens the app's own confirm dialog (2026-12-10): the words say what actually
	 *  happens — unlink, not delete — because the browser's plain confirm() could not. It now
	 *  lives in the sidebar's danger zone and acts on the row selected in the table. */
	let confirmTarget = $state<ProjectWithInsights | null>(null);
	let removing = $state(false);

	function remove(p: ProjectWithInsights) {
		confirmTarget = p;
	}

	async function removeConfirmed() {
		const p = confirmTarget;
		if (!p) return;
		removing = true;
		error = null;
		try {
			await api.deleteProject(p.id);
			if (selectedId === p.id) selectedId = null;
			confirmTarget = null;
			await invalidateAll();
		} catch (err) {
			error = message(err);
		} finally {
			removing = false;
		}
	}
</script>

<svelte:head>
	<title>Projects · monster.work</title>
</svelte:head>

<header class="page-head">
	<div class="page-head-row">
		<div>
			<h1 class="page-title">Projects</h1>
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
{#if notice}
	<Alert variant={notice.ok ? 'ok' : 'destructive'} role="status">{notice.text}</Alert>
{/if}

{#if data.projects.length === 0}
	<div class="page-sub">
		<span>No projects registered yet — use + New project above, then file work against it anywhere.</span>
	</div>
{:else}
	<Table
		class="ui-table-compact projects-table"
		columns={['Project', 'Folder', 'Active items', 'Total items', 'Runs', 'Failed runs', 'Last activity', 'SFE map']}
		caption="Registered projects with their insights — select a row to act on it in the sidebar"
	>
		{#each data.projects as p (p.id)}
			<!-- the row is the selection control; keyboard and pointer select alike. The table's own
						     semantics stay intact (no role on the tr) — the sidebar is where the actions live. -->
			<tr
				class="project-row"
				class:selected={selectedId === p.id}
				tabindex="0"
				aria-selected={selectedId === p.id}
				onclick={() => select(p)}
				onkeydown={(e) => onRowKeydown(e, p)}
			>
				<td><strong>{p.name}</strong></td>
				<td class="folder-cell"><span class="ui-mono" title={p.path}>{p.path}</span></td>
				<td>{p.activeItems}</td>
				<td>{p.totalItems}</td>
				<td>{p.runs}</td>
				<td>{p.failedRuns}</td>
				<td>{p.lastActivity ? timeAgo(p.lastActivity) : '—'}</td>
				<td
					title={p.sfe?.generatedAt
						? `Map scanned ${timeAgo(p.sfe.generatedAt)}`
						: 'No composition map yet — run the SFE for this project'}
				>
					{#if p.sfe?.exists}
						yes<span class="muted"> · {p.sfe.surfaces} S · {p.sfe.features} F · {p.sfe.entities} E</span>
					{:else}
						<span class="muted">no</span>
					{/if}
				</td>
			</tr>
		{/each}
	</Table>
{/if}

<SfeMapDialog
	open={mapOpen}
	projectName={mapProject?.name ?? ''}
	projectPath={mapProject?.path ?? ''}
	map={mapData}
	loading={mapLoading}
	error={mapError}
	onclose={() => (mapOpen = false)}
/>

<ConfirmDialog
	open={confirmTarget !== null}
	title={confirmTarget ? `Unregister "${confirmTarget.name}"?` : ''}
	note="This unlinks the folder from the app: its work items, run history and workbench sessions stay in the ledger but drop out of every view, and re-registering the folder brings them all back. New work cannot target it while it is unregistered."
	confirmLabel="Unregister"
	busy={removing}
	onconfirm={removeConfirmed}
	oncancel={() => (confirmTarget = null)}
/>

<PageRail label={selected ? selected.name : 'Registry notes'}>
	{#if selected}
		<div class="rail">
			<Card kicker="Selected" title={selected.name} description={selected.path} compact />
			<Card kicker="Composition (SFE)" compact>
				<div class="rail-actions">
					<Button
						variant="outline"
						size="sm"
						type="button"
						disabled={scanBusyId !== null}
						onclick={() => runSfe(selected)}
					>
						{scanBusyId === selected.id ? 'Scanning…' : 'Run SFE'}
						{#if scanBusyId === selected.id}<Spinner variant="dots" label="Scanning" />{/if}
					</Button>
					{#if !sfeEnabled}
						<p class="muted rail-hint">The SFE tool is off in Tools — a manual scan like this still runs.</p>
					{/if}
					{#if selected.sfe?.exists}
						<Button variant="outline" size="sm" type="button" onclick={() => viewMap(selected)}>Open SFE</Button>
					{:else}
						<p class="muted rail-hint">No composition map yet — run SFE to write one.</p>
					{/if}
				</div>
			</Card>
			<Card kicker="Danger zone" compact tone="danger">
				<div class="rail-actions">
					<Button variant="destructive" size="sm" type="button" disabled={removing} onclick={() => remove(selected)}>
						{removing ? 'Unregistering…' : 'Unregister project'}
					</Button>
					<p class="muted rail-hint">
						Unlinks the folder from the app. Its ledger data stays and comes back on re-register.
					</p>
				</div>
			</Card>
		</div>
	{:else}
		<div class="rail">
			<Card kicker="Registry" compact>
				<p class="muted">
					Work only happens in registered folders. Select a row to run its SFE, open its map or unregister it.
				</p>
			</Card>
		</div>
	{/if}
</PageRail>

<style>
	/* the row is the selection control: pointer + keyboard, with the selected state readable */
	.project-row {
		cursor: pointer;
	}
	.project-row:focus-visible {
		outline: 2px solid hsl(var(--ring));
		outline-offset: -2px;
	}
	.project-row[aria-selected='true'] {
		background: hsl(var(--accent));
	}
	.folder-cell {
		max-width: 320px;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.rail-actions {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 8px;
	}
	.rail-hint {
		font-size: 12px;
		line-height: 1.5;
		margin: 0;
	}
</style>
