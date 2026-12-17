<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { api } from '$lib/client/api';
	import { timeAgo } from '$lib/client/format';
	import type { ProjectWithInsights, SfeMap } from '$lib/types';
	import Alert from '$lib/components/ui/Alert.svelte';
	import Badge from '$lib/components/ui/Badge.svelte';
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
	// folders, so this page is where "where does work happen" is decided. With the SFE tool on,
	// each row runs the SFE CLI in the background; once a map exists, its document opens here.

	let { data }: { data: { projects: ProjectWithInsights[]; sfeEnabled?: boolean; error: string | null } } = $props();

	const sfeEnabled = $derived(data.sfeEnabled ?? false);
	let modalOpen = $state(false);
	let error = $derived(data.error);
	let busyId = $state<number | null>(null);
	let scanBusyId = $state<number | null>(null);
	let notice = $state<{ text: string; ok: boolean } | null>(null);

	let mapOpen = $state(false);
	let mapProject = $state<ProjectWithInsights | null>(null);
	let mapData = $state<SfeMap | null>(null);
	let mapLoading = $state(false);
	let mapError = $state<string | null>(null);

	const message = (e: unknown) => (e instanceof Error ? e.message : String(e));
	const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

	/** The preview chip's start line per project (the workbench spec §11.7). Saved on change. */
	async function saveDev(id: number, command: string) {
		busyId = id;
		try {
			await api.updateProject(id, { devCommand: command.trim() || undefined });
			await invalidateAll();
		} catch (e) {
			error = message(e);
		} finally {
			busyId = null;
		}
	}

	/** Queue a background SFE scan for a project, then follow the job so the row updates itself. */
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
	 *  happens — unlink, not delete — because the browser's plain confirm() could not. */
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
		class="ui-table-compact"
		columns={['Project', 'Work', 'Runs', 'Composition', 'Last activity', 'Status', 'Actions']}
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
				<td
					title={p.sfe?.generatedAt
						? `Scanned ${timeAgo(p.sfe.generatedAt)}`
						: 'No composition map yet — run the SFE CLI for this project'}
				>
					{#if p.sfe?.exists}
						<span class="ui-mono">{p.sfe.surfaces} S · {p.sfe.features} F · {p.sfe.entities} E</span>
						{#if p.sfe.stale}<span class="muted"> · stale</span>{/if}
						<span class="sfe-doc-cell">
							<Button variant="link" size="sm" type="button" onclick={() => viewMap(p)}>View document</Button>
						</span>
					{:else}
						<span class="muted">no map yet</span>
					{/if}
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
					<div class="project-actions">
						{#if sfeEnabled}
							<Button
								variant="outline"
								size="sm"
								type="button"
								disabled={scanBusyId !== null}
								onclick={() => runSfe(p)}
							>
								{scanBusyId === p.id ? 'Scanning…' : 'Run SFE'}
								{#if scanBusyId === p.id}<Spinner variant="dots" label="Scanning" />{/if}
							</Button>
						{/if}
						<Button variant="outline" size="sm" type="button" disabled={busyId !== null} onclick={() => remove(p)}>
							{busyId === p.id ? 'Removing…' : 'Unregister'}
						</Button>
					</div>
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

<PageRail label="Registry notes">
	<div class="rail">
		<Card kicker="Registry" compact>
			<p class="muted">Work only happens in registered folders. Register one, then file against it anywhere.</p>
		</Card>
	</div>
</PageRail>

<style>
	.project-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
	}
	.sfe-doc-cell {
		display: block;
		margin-top: 2px;
	}
	.sfe-doc-cell :global(.ui-btn) {
		height: auto;
		padding: 0;
	}
</style>
