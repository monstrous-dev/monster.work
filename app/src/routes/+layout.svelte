<script lang="ts">
	import '../app.css';
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';
	import { api } from '$lib/client/api';
	import type { BoardCounts } from '$lib/types';

	let { children }: { children: import('svelte').Snippet } = $props();

	const ZERO: BoardCounts = {
		captured: 0,
		classifying: 0,
		queued: 0,
		running: 0,
		review: 0,
		done: 0,
		failed: 0,
		dropped: 0,
		total: 0,
		unread: 0
	};

	// The rail badge is the mailbox's: every unread item that is not closed (ADR-0010).
	let counts = $state<BoardCounts>({ ...ZERO });
	const unread = $derived(counts.unread);

	// The badge follows the board; pages surface their own errors, this one just goes stale.
	onMount(() => {
		let alive = true;
		const refresh = async () => {
			try {
				const c = await api.board({ pair: false });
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
				Inbox{#if unread > 0}<span class="chip" title="{unread} unread">{unread}</span>{/if}
			</a>
			<a href={resolve('/inbox/new')}>New item</a>
			<a href={resolve('/settings')}>Settings</a>
		</nav>
	</header>
	<main>
		{@render children()}
	</main>
</div>
