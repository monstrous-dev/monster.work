<script lang="ts">
	import '../app.css';
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';
	import { api } from '$lib/client/api';
	import type { BoardCounts } from '$lib/types';

	let { children }: { children: import('svelte').Snippet } = $props();

	let counts = $state<BoardCounts>({ intake: 0, running: 0, review: 0, done: 0, failed: 0, total: 0 });
	const open = $derived(counts.intake + counts.running + counts.review);

	// The rail badge follows the board; pages surface their own errors, this one just goes stale.
	onMount(() => {
		let alive = true;
		const refresh = async () => {
			try {
				const c = await api.board();
				if (alive) counts = c;
			} catch {
				/* shown by the page that owns the data */
			}
		};
		void refresh();
		const t = setInterval(refresh, 3000);
		return () => {
			alive = false;
			clearInterval(t);
		};
	});
</script>

<svelte:head>
	<title>monster.work</title>
</svelte:head>

<div class="shell">
	<header class="topbar">
		<a class="brand" href={resolve('/')}>monster<span class="brand-dot">.work</span></a>
		<nav class="nav">
			<a href={resolve('/')}>Conductor</a>
			<a href={resolve('/inbox')}>
				Inbox{#if open > 0}<span class="chip">{open}</span>{/if}
			</a>
			<a href={resolve('/inbox/new')}>New item</a>
			<a href={resolve('/settings')}>Settings</a>
		</nav>
	</header>
	<main>
		{@render children()}
	</main>
</div>
