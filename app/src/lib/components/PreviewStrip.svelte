<script lang="ts">
	import { api } from '$lib/client/api';
	import { renderLite } from '$lib/client/markdown';
	import { base } from '$app/paths';
	import type { DevServerState, RegisteredProject } from '$lib/types';
	import Button from '$lib/components/ui/Button.svelte';
	import Icon from '$lib/components/ui/Icon.svelte';
	import Spinner from '$lib/components/ui/Spinner.svelte';

	// The preview strip (the workbench spec §11.4): the session's results, one tab each — a
	// document renders beside the chat; the dev server lives in its own browser tab (an https
	// page cannot iframe a loopback http server, and a top-level loopback navigation can, so the
	// Open button is a real new tab). Content-driven: absent when there is nothing to preview.

	let {
		project,
		openedFiles = [],
		latestPath = null,
		onproject
	}: {
		/** The project the strip previews; null shows the picker row only. */
		project: RegisteredProject | null;
		/** Files the session read/edited — offered as tabs (locked decision 4: "explicitly opened"). */
		openedFiles?: string[];
		/** The newest deliverable, pinned left as `latest` (locked decision 4: "auto-pinned" too). */
		latestPath?: string | null;
		/** Binds the strip's project (the picker row) — the parent owns it. */
		onproject?: (p: RegisteredProject) => void;
	} = $props();

	interface Tab {
		key: string;
		label: string;
		path: string | null; // null = the latest pin when its path is unknown
		kind: 'latest' | 'file';
	}

	let projects = $state<RegisteredProject[]>([]);
	let server = $state<DevServerState | null>(null);
	let activeKey = $state<string | null>(null);
	let content = $state<string | null>(null);
	let loading = $state(false);
	let error = $state<string | null>(null);
	let expanded = $state(true);
	let showLog = $state(false);
	let busyServer = $state(false);

	const tabs = $derived.by(() => {
		const out: Tab[] = [];
		if (latestPath) out.push({ key: `latest:${latestPath}`, label: 'latest', path: latestPath, kind: 'latest' });
		for (const f of openedFiles)
			out.push({ key: `file:${f}`, label: f.split(/[\\/]/).pop() ?? f, path: f, kind: 'file' });
		return out;
	});

	const active = $derived(tabs.find((t) => t.key === activeKey) ?? tabs[0] ?? null);
	const isHtml = $derived(active?.path?.endsWith('.html') || active?.path?.endsWith('.htm') || false);
	const isMd = $derived(active?.path?.endsWith('.md') || active?.path?.endsWith('.markdown') || false);

	// One poll for the server chip; content is fetched on tab change, not polled (a document
	// re-fetches when a turn touches it — the parent bumps `openedFiles` identity for that).
	$effect(() => {
		if (!project) {
			server = null;
			return;
		}
		let alive = true;
		const poll = async () => {
			try {
				const s = await api.devServer(project.id);
				if (alive) server = s;
			} catch {
				/* the chip keeps its last state; the next poll re-checks */
			}
		};
		void poll();
		const t = setInterval(poll, 3000);
		return () => {
			alive = false;
			clearInterval(t);
		};
	});

	// Load the active tab's document whenever it (or its file list) changes.
	$effect(() => {
		void active?.key;
		if (!project || !active?.path) {
			content = null;
			return;
		}
		loading = true;
		error = null;
		api
			.readProjectDoc(project.id, active.path)
			.then((text) => (content = text))
			.catch((e) => (error = e instanceof Error ? e.message : String(e)))
			.finally(() => (loading = false));
	});

	async function loadProjects() {
		try {
			const r = await api.projects({});
			projects = r.projects;
		} catch {
			/* the picker shows nothing; the session still works */
		}
	}

	function pickProject(e: Event) {
		const id = Number((e.target as HTMLSelectElement).value);
		const p = projects.find((x) => x.id === id);
		if (p) onproject?.(p);
	}

	async function start() {
		if (!project) return;
		busyServer = true;
		error = null;
		try {
			server = await api.startDevServer(project.id);
		} catch (e) {
			error = e instanceof Error ? e.message : String(e);
		} finally {
			busyServer = false;
		}
	}

	async function stop() {
		if (!project) return;
		busyServer = true;
		try {
			server = await api.stopDevServer(project.id);
		} catch (e) {
			error = e instanceof Error ? e.message : String(e);
		} finally {
			busyServer = false;
		}
	}

	function openServerTab() {
		if (server?.url) window.open(server.url, '_blank', 'noopener');
	}
</script>

{#if project || projects.length > 0}
	<div class="strip" data-expanded={expanded}>
		<div class="strip-bar">
			{#if !project}
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- a11y lint only -->
				<select
					class="strip-project"
					onfocus={loadProjects}
					onclick={loadProjects}
					onchange={pickProject}
					aria-label="Pick the project to preview"
				>
					<option value="">Preview project…</option>
					{#each projects as p (p.id)}
						<option value={p.id}>{p.name}</option>
					{/each}
				</select>
			{:else}
				{#each tabs as t (t.key)}
					<button
						class="strip-tab"
						type="button"
						class:is-active={active?.key === t.key}
						onclick={() => (activeKey = t.key)}
					>
						<!-- lucide file-text (the pinned deliverable) / file (an opened file) — the
						     app's icon convention: path data inlined in ui/Icon.svelte -->
						<Icon name={t.kind === 'latest' ? 'file-text' : 'file'} size={12} />
						{t.label}
					</button>
				{/each}

				<div class="strip-server">
					{#if !server || server.status === 'stopped'}
						<Button size="sm" variant="outline" type="button" onclick={start} disabled={busyServer}>
							<Icon name="play" size={11} /> run {project.name}
						</Button>
					{:else if server.status === 'starting'}
						<span class="strip-server-state"><Spinner label="server starting" /> starting…</span>
					{:else if server.status === 'running'}
						<span class="strip-server-state is-up">
							<Icon name="play" size={11} />
							{server.port ? `127.0.0.1:${server.port}` : server.url}
						</span>
						<Button size="sm" type="button" onclick={openServerTab}>
							<Icon name="external-link" size={11} /> Open
						</Button>
						<Button size="sm" variant="outline" type="button" onclick={stop} disabled={busyServer}>Stop</Button>
					{:else}
						<span class="strip-server-state is-failed">failed</span>
						<Button size="sm" variant="outline" type="button" onclick={start} disabled={busyServer}>Retry</Button>
					{/if}
					{#if server?.logTail?.length}
						<button class="strip-log-btn" type="button" onclick={() => (showLog = !showLog)}>log</button>
					{/if}
				</div>
			{/if}

			{#if tabs.length > 0}
				<button class="strip-fold" type="button" onclick={() => (expanded = !expanded)} aria-expanded={expanded}>
					{expanded ? 'fold' : 'show'}
				</button>
			{/if}
		</div>

		{#if showLog && server?.logTail?.length}
			<pre class="strip-log">{server.logTail.join('\n')}</pre>
		{/if}
		{#if server?.status === 'failed' && server.error}
			<p class="strip-error" role="alert">{server.error}</p>
			{#if server.logTail?.length}
				<pre class="strip-log">{server.logTail.slice(-10).join('\n')}</pre>
			{/if}
		{/if}

		{#if expanded && active}
			<div class="strip-pane">
				{#if loading}
					<Spinner label="loading document" />
				{:else if error}
					<p class="strip-error" role="alert">{error}</p>
				{:else if isHtml}
					<iframe class="strip-html" sandbox="allow-same-origin" title={active.label} srcdoc={content ?? ''}></iframe>
				{:else if isMd}
					<div class="strip-md lite">
						<!-- eslint-disable-next-line svelte/no-at-html-tags -- markdown-lite: escaped first -->
						{@html renderLite(content ?? '', base, () => null)}
					</div>
				{:else}
					<pre class="strip-text">{content}</pre>
				{/if}
			</div>
		{/if}
	</div>
{/if}

<style>
	.strip {
		border-top: 1px solid hsl(var(--border));
		padding-top: 8px;
		margin-top: 8px;
	}
	.strip-bar {
		display: flex;
		align-items: center;
		gap: 6px;
		flex-wrap: wrap;
	}
	.strip-tab {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		border: 1px solid hsl(var(--border));
		background: hsl(var(--muted) / 0.4);
		border-radius: 999px;
		padding: 3px 10px;
		/* a file name is code: the mono face is what makes a pill read as a file, not a filter */
		font-family: var(--font-mono);
		font-size: 12px;
		color: hsl(var(--muted-foreground));
		cursor: pointer;
	}
	.strip-tab.is-active {
		background: hsl(var(--primary));
		color: hsl(var(--primary-foreground));
		border-color: hsl(var(--primary));
	}
	.strip-server {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		margin-left: auto;
	}
	.strip-server-state {
		font-size: 12px;
		color: hsl(var(--muted-foreground));
	}
	.strip-server-state.is-up {
		color: hsl(var(--foreground));
	}
	.strip-server-state.is-failed {
		color: hsl(var(--destructive));
	}
	.strip-log-btn,
	.strip-fold,
	.strip-project {
		border: 0;
		background: transparent;
		font-size: 12px;
		color: hsl(var(--muted-foreground));
		cursor: pointer;
		padding: 3px 6px;
	}
	.strip-log {
		max-height: 140px;
		overflow: auto;
		font-size: 11.5px;
		background: hsl(var(--muted) / 0.4);
		border-radius: 8px;
		padding: 8px;
		margin: 6px 0 0;
		white-space: pre-wrap;
	}
	.strip-error {
		font-size: 12.5px;
		color: hsl(var(--destructive));
		margin: 6px 0 0;
	}
	.strip-pane {
		border: 1px solid hsl(var(--border));
		border-radius: 10px;
		margin-top: 8px;
		padding: 10px;
		max-height: 320px;
		overflow: auto;
	}
	.strip-html {
		width: 100%;
		height: 300px;
		border: 0;
		background: white;
	}
	.strip-text,
	.strip-md {
		font-size: 13px;
		white-space: pre-wrap;
		margin: 0;
	}
</style>
