<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { api } from '$lib/client/api';

	let title = $state('');
	let spec = $state('');
	let targetProject = $state('');
	let submitting = $state(false);
	let error = $state<string | null>(null);

	// POST /api/intake — THE intake contract, validated again on the server (title >= 3, spec >= 10).
	async function submit(e: SubmitEvent) {
		e.preventDefault();
		submitting = true;
		error = null;
		try {
			const item = await api.createIntake({ title, spec, targetProject: targetProject || undefined });
			await goto(resolve(`/work/${item.publicId}`));
		} catch (e) {
			error = e instanceof Error ? e.message : String(e);
		} finally {
			submitting = false;
		}
	}
</script>

<svelte:head>
	<title>New item · monster.work</title>
</svelte:head>

<header class="page-head">
	<span class="kicker">Intake</span>
	<h1 class="page-title">File a work item</h1>
	<p class="page-sub">A title, the work in plain words, and — optionally — the folder zeroshot should run in.</p>
</header>

<form class="card card-pad form" onsubmit={submit}>
	<label>
		Title
		<input bind:value={title} required minlength={3} maxlength={200} placeholder="Fix the login button on Safari" />
	</label>
	<label>
		Spec
		<textarea
			bind:value={spec}
			required
			minlength={10}
			rows="12"
			placeholder="What is wrong, what should change, how to verify it. Markdown is fine."></textarea>
	</label>
	<label>
		Target project <span class="muted">(optional — the folder the cluster works in)</span>
		<input bind:value={targetProject} placeholder="E:/path/to/repo" />
	</label>
	{#if error}
		<p class="notice error" role="alert">{error}</p>
	{/if}
	<div class="inline">
		<button class="btn primary" type="submit" disabled={submitting}>{submitting ? 'Filing…' : 'File work item'}</button>
		<a class="btn" href={resolve('/inbox')}>Cancel</a>
	</div>
</form>
