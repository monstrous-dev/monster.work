<script lang="ts">
	import { api } from '$lib/client/api';
	import { folderName, pickerProjects } from '$lib/client/picker';
	import type { ProjectWithInsights } from '$lib/types';
	import Button from '$lib/components/ui/Button.svelte';
	import Spinner from '$lib/components/ui/Spinner.svelte';

	// The switch's project picker (the workbench spec §11.1): a dropdown with a search-ahead box,
	// chips for the most recent ten projects, and — at the bottom — the folder browse that
	// registers a new project on the spot. Escape closes; Enter picks the first match.

	let {
		open,
		onpick,
		onclose,
		modal = false,
		label = 'Choose a project'
	}: {
		open: boolean;
		onpick: (project: ProjectWithInsights) => void;
		onclose: () => void;
		/** Inside a dialog the picker renders inline: no anchored popover, no document outside-click. */
		modal?: boolean;
		/** The dialog's accessible name. */
		label?: string;
	} = $props();

	let projects = $state<ProjectWithInsights[]>([]);
	let query = $state('');
	let loading = $state(false);
	let browsing = $state(false);
	let error = $state<string | null>(null);
	let boxEl = $state<HTMLElement | null>(null);
	let searchEl = $state<HTMLInputElement | null>(null);

	const filtered = $derived(pickerProjects(projects, query));

	async function load() {
		loading = true;
		error = null;
		try {
			const r = await api.projects({});
			projects = r.projects;
		} catch (e) {
			error = e instanceof Error ? e.message : String(e);
		} finally {
			loading = false;
		}
	}

	/** The bottom button: pick a folder on this machine and register it as a project right here. */
	async function browseAndRegister() {
		browsing = true;
		error = null;
		try {
			const { picked } = await api.pickFolder();
			if (picked) {
				const name = folderName(picked);
				const registered = await api.registerProject({ name, path: picked });
				// Refresh once so the new project joins the chips like every other one, then select it.
				projects = (await api.projects({})).projects;
				onpick(projects.find((p) => p.id === registered.project.id) ?? registered.project);
			}
		} catch (e) {
			error = e instanceof Error ? e.message : String(e);
		} finally {
			browsing = false;
		}
	}

	function keydown(e: KeyboardEvent) {
		if (e.key === 'Escape') {
			e.stopPropagation();
			onclose();
		} else if (e.key === 'Enter' && filtered.length > 0) {
			e.preventDefault();
			onpick(filtered[0]);
		}
	}

	function outside(e: MouseEvent) {
		if (boxEl && !boxEl.contains(e.target as Node)) onclose();
	}

	$effect(() => {
		if (!open) return;
		void load();
		query = '';
		error = null;
		const t = setTimeout(() => searchEl?.focus(), 0);
		if (!modal) document.addEventListener('mousedown', outside, true);
		return () => {
			clearTimeout(t);
			document.removeEventListener('mousedown', outside, true);
		};
	});
</script>

{#if open}
	<div
		class="pick-pop"
		class:is-modal={modal}
		bind:this={boxEl}
		role="dialog"
		tabindex="-1"
		aria-label={label}
		onkeydown={keydown}
	>
		<input
			class="ui-input pick-search"
			type="text"
			bind:this={searchEl}
			bind:value={query}
			placeholder="Search projects…"
			autocomplete="off"
			spellcheck="false"
			aria-label="Search projects"
		/>

		<div class="pick-chips">
			{#if loading}
				<Spinner label="reading the registry" />
			{:else if filtered.length === 0}
				<p class="pick-empty">
					{query ? `No project matches “${query}”.` : 'No projects registered yet — pick a folder below.'}
				</p>
			{:else}
				{#each filtered as p (p.id)}
					<button class="pick-chip" type="button" onclick={() => onpick(p)} title={p.path}>
						<span class="pick-chip-name">{p.name}</span>
						<span class="pick-chip-path">{p.path}</span>
					</button>
				{/each}
			{/if}
		</div>

		{#if error}
			<p class="pick-empty" role="alert">{error}</p>
		{/if}

		<div class="pick-foot">
			<span class="pick-hint">Not in the list?</span>
			<Button size="sm" variant="outline" type="button" disabled={browsing} onclick={browseAndRegister}>
				{browsing ? 'Waiting for the folder…' : 'Browse for a new folder…'}
			</Button>
		</div>
	</div>
{/if}
