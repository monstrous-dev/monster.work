<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { resolve } from '$app/paths';
	import Alert from '$lib/components/ui/Alert.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Card from '$lib/components/ui/Card.svelte';
	import Spinner from '$lib/components/ui/Spinner.svelte';
	import Switch from '$lib/components/ui/Switch.svelte';
	import Table from '$lib/components/ui/Table.svelte';
	import { api } from '$lib/client/api';
	import { timeAgo } from '$lib/client/format';
	import type { ProjectWithInsights, ToolInfo } from '$lib/types';

	// Tools: each capability with one on/off switch and an honest account of both states. The first
	// tool is the SFE composition CLI — switch it on to auto-assign every new item at /inbox/new a
	// Surface · Core Feature · Entity from the project map and keep each project's .monster/sfe.json
	// fresh; switch it off and grilling asks the person for the SFE instead. The table below runs
	// the same scanner on demand per project.

	let { data }: { data: { tools: ToolInfo[]; projects: ProjectWithInsights[]; error: string | null } } = $props();

	const tools = $derived(data.tools);
	const projects = $derived(data.projects);

	let busylKey = $state<string | null>(null);
	let scanBusyId = $state<number | null>(null);
	let error = $state<string | null>(null);
	let notice = $state<{ text: string; ok: boolean } | null>(null);

	const message = (e: unknown) => (e instanceof Error ? e.message : String(e));
	const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

	async function toggle(tool: ToolInfo, enabled: boolean) {
		busylKey = tool.key;
		error = null;
		notice = null;
		try {
			const r = await api.setToolEnabled(tool.key, enabled);
			const queued = r.queued ?? 0;
			notice = {
				text: `${r.tool?.name ?? tool.name} switched ${enabled ? 'on' : 'off'}.${queued > 0 ? ` Scanning ${queued} project${queued === 1 ? '' : 's'} in the background — the sidebar notifies you as each map is ready.` : ''}`,
				ok: true
			};
			await invalidateAll();
		} catch (e) {
			error = message(e);
		} finally {
			busylKey = null;
		}
	}

	/** Queue a background SFE scan for a project, then follow the job until it settles. */
	async function scan(project: ProjectWithInsights) {
		scanBusyId = project.id;
		error = null;
		notice = null;
		try {
			const before = project.sfe?.generatedAt ?? null;
			await api.scanProjectSfe(project.id);
			let completed = false;
			const deadline = Date.now() + 45_000;
			while (Date.now() < deadline) {
				await sleep(650);
				const r = await api.projectSfe(project.id);
				const job = r.job;
				if (job?.status === 'failed') throw new Error(job.error ?? 'SFE scan failed');
				if (job?.status === 'done') {
					const s = r.summary;
					notice = {
						text: `SFE map updated for ${project.name} in ${job.durationMs ?? 0} ms — ${s.surfaces} surface${s.surfaces === 1 ? '' : 's'} · ${s.features} core feature${s.features === 1 ? '' : 's'} · ${s.entities} entit${s.entities === 1 ? 'y' : 'ies'} → ${s.path}.`,
						ok: true
					};
					completed = true;
					break;
				}
				if (!job && r.summary.generatedAt && r.summary.generatedAt !== before) {
					const s = r.summary;
					notice = {
						text: `SFE map updated for ${project.name} — ${s.surfaces} surface${s.surfaces === 1 ? '' : 's'} · ${s.features} core feature${s.features === 1 ? '' : 's'} · ${s.entities} entit${s.entities === 1 ? 'y' : 'ies'} → ${s.path}.`,
						ok: true
					};
					completed = true;
					break;
				}
			}
			if (!completed) {
				notice = {
					text: `SFE scan for ${project.name} is still running in the background — the sidebar notifies you when it is done.`,
					ok: true
				};
			}
			await invalidateAll();
		} catch (e) {
			error = message(e);
		} finally {
			scanBusyId = null;
		}
	}
</script>

<svelte:head>
	<title>Tools · monster.work</title>
</svelte:head>

<div class="page">
	<header class="page-head">
		<div class="page-head-row">
			<div>
				<span class="kicker">Workshop</span>
				<h1 class="page-title">Tools</h1>
				<p class="page-sub">
					Capabilities you can switch on and off. Each tool says what it does in both states; the first one maps a
					project's composition of Surfaces, Core Features and Entities.
				</p>
			</div>
		</div>
	</header>

	{#if data.error}
		<Alert variant="destructive" role="alert">{data.error}</Alert>
	{/if}
	{#if error}
		<Alert variant="destructive" role="alert">{error}</Alert>
	{/if}
	{#if notice}
		<Alert variant={notice.ok ? 'ok' : 'default'} role="status">{notice.text}</Alert>
	{/if}

	<section class="stack" aria-label="Tools">
		{#each tools as tool, i (tool.key)}
			<Card
				class="tool-card"
				kicker={`Tool ${String(i + 1).padStart(2, '0')} · ${tool.kind}`}
				title={tool.name}
				description={tool.description}
			>
				<div class="tool-switch-row">
					<Switch
						checked={tool.enabled}
						label={tool.enabled ? `${tool.name} is on` : `${tool.name} is off`}
						description={tool.enabled
							? 'Active for every new work item and project touchpoint.'
							: 'Inactive — grilling handles the composition with you instead.'}
						disabled={busylKey === tool.key}
						onchange={(e) => toggle(tool, e.currentTarget.checked)}
					/>
					<span class="tool-state ui-mono" class:is-on={tool.enabled}>{tool.enabled ? 'ON' : 'OFF'}</span>
				</div>
				<div class="tool-behaviors">
					<p class="tool-behavior">
						<span class="kicker">When on</span>
						{tool.whenOn}
					</p>
					<p class="tool-behavior">
						<span class="kicker">When off</span>
						{tool.whenOff}
					</p>
				</div>
				<div class="tool-command">
					<span class="kicker">Run the CLI on demand</span>
					<code>{tool.command}</code>
					<span class="muted">
						from the app folder — scans one project into its <code>.monster/sfe.json</code> in a few seconds.
					</span>
				</div>
			</Card>
		{/each}
	</section>

	<section class="settings-section" aria-label="Project composition maps">
		<span class="kicker">Project composition maps</span>
		<p class="muted tool-section-note">
			Every registered project's <code>.monster/sfe.json</code> — the file that stays in context for the Chief, grilling and
			item chats. Scan any project on demand; with the tool on, intake and project registration keep it current automatically.
		</p>
		{#if projects.length === 0}
			<p class="read-line muted">
				No projects registered yet — register one at <a href={resolve('/projects')}>Projects</a> first.
			</p>
		{:else}
			<Table
				class="ui-table-compact"
				columns={['Project', 'Composition', 'Map updated', 'Scan']}
				caption="Projects and their SFE maps"
			>
				{#each projects as p (p.id)}
					<tr>
						<td>
							<strong>{p.name}</strong>
							<span class="muted" title={p.path} style="display:block;font-size:12px">{p.path}</span>
						</td>
						<td>
							{#if p.sfe?.exists}
								<span class="ui-mono">{p.sfe.surfaces} S · {p.sfe.features} F · {p.sfe.entities} E</span>
								{#if p.sfe.stale}<span class="muted"> · stale</span>{/if}
							{:else}
								<span class="muted">no map yet</span>
							{/if}
						</td>
						<td class="muted">{p.sfe?.generatedAt ? timeAgo(p.sfe.generatedAt) : '—'}</td>
						<td>
							<Button variant="outline" size="sm" type="button" disabled={scanBusyId !== null} onclick={() => scan(p)}>
								{scanBusyId === p.id ? 'Scanning…' : 'Scan now'}
								{#if scanBusyId === p.id}<Spinner variant="dots" label="Scanning" />{/if}
							</Button>
						</td>
					</tr>
				{/each}
			</Table>
		{/if}
	</section>
</div>
