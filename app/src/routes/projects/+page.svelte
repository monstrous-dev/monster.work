<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { api } from '$lib/client/api';
	import { timeAgo } from '$lib/client/format';
	import type { ProjectWithInsights } from '$lib/types';
	import Alert from '$lib/components/ui/Alert.svelte';
	import Badge from '$lib/components/ui/Badge.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Card from '$lib/components/ui/Card.svelte';
	import Input from '$lib/components/ui/Input.svelte';
	import Table from '$lib/components/ui/Table.svelte';

	// The project registry: manage the folders work may target, and read each one's ledger facts.
	// Registration is the gate — intake, a classification pick and the Chief all refuse unregistered
	// folders, so this page is where "where does work happen" is decided.

	let { data }: { data: { projects: ProjectWithInsights[]; error: string | null } } = $props();

	let name = $state('');
	let path = $state('');
	let busy = $state(false);
	let picking = $state(false);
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
	async function browse() {
		picking = true;
		error = null;
		try {
			const { picked } = await api.pickFolder();
			if (picked) {
				path = picked;
				if (!name.trim()) name = path.split(/[\\/]/).filter(Boolean).pop() ?? '';
			}
		} catch (e) {
			error = e instanceof Error ? e.message : String(e);
		} finally {
			picking = false;
		}
	}

	async function register(e: SubmitEvent) {
		e.preventDefault();
		busy = true;
		error = null;
		try {
			await api.registerProject({ name: name.trim(), path: path.trim() });
			name = '';
			path = '';
			await invalidateAll();
		} catch (err) {
			error = err instanceof Error ? err.message : String(err);
		} finally {
			busy = false;
		}
	}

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
		<span class="kicker">Registry</span>
		<h1 class="page-title">Projects</h1>
		<div class="page-sub">
			<span>Work only happens in registered folders. Register one, then file against it anywhere.</span>
		</div>
	</header>

	{#if error}
		<Alert variant="destructive" role="alert">{error}</Alert>
	{/if}

	<Card>
		<form class="register" onsubmit={register}>
			<label class="ui-field">
				<span class="ui-field-label">Name</span>
				<Input bind:value={name} required maxlength={100} placeholder="LeonTycoon" />
			</label>
			<label class="ui-field">
				<span class="ui-field-label">Folder</span>
				<div class="folder-row">
					<Input bind:value={path} required placeholder="E:/projects/leon-tycoon" />
					<Button variant="outline" type="button" disabled={picking || busy} onclick={browse}>
						{picking ? 'Waiting…' : 'Browse…'}
					</Button>
				</div>
				<span class="ui-help">
					The folder zeroshot clusters run in — it must exist on this machine. Browse opens your OS folder dialog.
				</span>
			</label>
			<div class="register-actions">
				<Button type="submit" disabled={busy || !name.trim() || !path.trim()}>
					{busy ? 'Registering…' : 'Register project'}
				</Button>
				<!-- the disabled button says why: no silent dead button (grouping audit 2026-12-06) -->
				{#if !busy && (!name.trim() || !path.trim())}
					<span class="ui-help register-why">A name and an existing folder are required.</span>
				{/if}
			</div>
		</form>
	</Card>

	{#if data.projects.length === 0}
		<div class="page-sub">
			<span>No projects registered yet — register the first folder above, then file work against it.</span>
		</div>
	{:else}
		<Table
			columns={['Project', 'Work', 'Runs', 'Last activity', 'Status', '']}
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
								placeholder="dev command — npm run dev -- --port {'{{port}}'}"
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
