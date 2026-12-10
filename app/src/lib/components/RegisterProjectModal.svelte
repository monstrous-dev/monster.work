<script lang="ts">
	import { onMount } from 'svelte';
	import { api } from '$lib/client/api';
	import { folderName } from '$lib/client/picker';
	import type { RegisteredProject } from '$lib/types';
	import Alert from '$lib/components/ui/Alert.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Input from '$lib/components/ui/Input.svelte';
	import FolderBrowser from '$lib/components/FolderBrowser.svelte';

	// The one register form, shared by the projects page's + button and the intake page's header:
	// a dialog over the app's own overlay shell (.ui-overlay / .ui-dialog). Escape and a backdrop
	// click close it; the folder's Browse opens the IN-APP folder browser (2026-12-10) — a listing
	// rendered in this same window, so it appears with the first paint. It used to shell out to the
	// OS dialog through PowerShell, which cost 4 s of cold start before the window even began.

	let {
		open,
		onregistered,
		onclose
	}: {
		open: boolean;
		/** The freshly registered project — the caller selects/refreshes with it. */
		onregistered: (project: RegisteredProject) => void;
		onclose: () => void;
	} = $props();

	let name = $state('');
	let path = $state('');
	let busy = $state(false);
	/** The in-app folder browser is showing (Browse…). */
	let browsing = $state(false);
	let error = $state<string | null>(null);
	let dialogEl = $state<HTMLElement | null>(null);

	const canSubmit = $derived(name.trim().length > 0 && path.trim().length > 0 && !busy);

	/** Browse… → the in-app browser, starting at the folder already typed (or the workspace root). */
	function browse() {
		error = null;
		browsing = true;
	}

	/** The browser chose a folder: fill the path and suggest the name when it is still empty. */
	function pickedFolder(picked: string) {
		browsing = false;
		path = picked;
		if (!name.trim()) name = folderName(picked);
	}

	async function submit(e: SubmitEvent) {
		e.preventDefault();
		if (!canSubmit) return;
		busy = true;
		error = null;
		try {
			const r = await api.registerProject({ name: name.trim(), path: path.trim() });
			name = '';
			path = '';
			onregistered(r.project);
		} catch (err) {
			error = err instanceof Error ? err.message : String(err);
		} finally {
			busy = false;
		}
	}

	function keydown(e: KeyboardEvent) {
		if (e.key === 'Escape') {
			e.stopPropagation();
			onclose();
		}
	}

	function backdrop(e: MouseEvent) {
		if (dialogEl && !dialogEl.contains(e.target as Node)) onclose();
	}

	$effect(() => {
		if (!open) return;
		error = null;
		const t = setTimeout(() => dialogEl?.querySelector('input')?.focus(), 0);
		document.addEventListener('mousedown', backdrop, true);
		return () => {
			clearTimeout(t);
			document.removeEventListener('mousedown', backdrop, true);
		};
	});

	onMount(() => {
		return () => document.removeEventListener('mousedown', backdrop, true);
	});
</script>

{#if open}
	<div class="ui-overlay"></div>
	<div
		class="ui-dialog register-dialog"
		bind:this={dialogEl}
		role="dialog"
		aria-modal="true"
		aria-label="Register a project"
		tabindex="-1"
		onkeydown={keydown}
	>
		<span class="kicker">New project</span>
		<h2 class="register-title">Register a project</h2>
		<form class="register-form" onsubmit={submit}>
			<label class="ui-field">
				<span class="ui-field-label">Name</span>
				<Input bind:value={name} required maxlength={100} placeholder="Data Monster" />
			</label>
			<label class="ui-field">
				<span class="ui-field-label">Folder</span>
				<div class="register-folder">
					<Input bind:value={path} required placeholder="E:/projects/data-monster" />
					<Button variant="outline" type="button" disabled={busy || browsing} onclick={browse}>
						{browsing ? 'Browsing…' : 'Browse…'}
					</Button>
				</div>
				{#if browsing}
					<div class="register-browser">
						<FolderBrowser
							open={browsing}
							initial={path.trim()}
							onpick={pickedFolder}
							onclose={() => (browsing = false)}
						/>
					</div>
				{:else}
					<span class="ui-help">
						The folder the work runs in — it must exist on this machine. Browse lists the folders right here.
					</span>
				{/if}
			</label>
			{#if error}
				<Alert variant="destructive" role="alert">{error}</Alert>
			{/if}
			<div class="register-actions">
				<Button type="submit" disabled={!canSubmit}>{busy ? 'Registering…' : 'Register project'}</Button>
				<Button variant="outline" type="button" onclick={onclose}>Cancel</Button>
			</div>
		</form>
	</div>
{/if}

<style>
	.register-dialog {
		width: min(480px, calc(100vw - 32px));
	}
	.register-title {
		margin: 2px 0 14px;
		font-size: 17px;
		font-weight: 500;
		letter-spacing: -0.01em;
	}
	.register-form {
		display: flex;
		flex-direction: column;
		gap: 14px;
	}
	.register-folder {
		display: flex;
		gap: 8px;
		align-items: center;
	}
	.register-folder :global(input) {
		flex: 1;
		min-width: 0;
	}
	.register-browser {
		margin-top: 8px;
	}
	.register-actions {
		display: flex;
		gap: 8px;
		margin-top: 4px;
	}
</style>
