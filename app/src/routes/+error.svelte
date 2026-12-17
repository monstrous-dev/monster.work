<script lang="ts">
	import { resolve } from '$app/paths';
	import Card from '$lib/components/ui/Card.svelte';
	import PageRail from '$lib/components/PageRail.svelte';
	import { page } from '$app/state';
</script>

<svelte:head>
	<title>{page.status} · monster.work</title>
</svelte:head>

<div class="page-head">
	<h1 class="page-title">{page.error?.message ?? 'Something went wrong'}</h1>
	<p class="page-sub"><a href={resolve('/inbox')}>Back to the inbox</a></p>
</div>

<PageRail label="Where to go">
	<div class="rail">
		<Card kicker="Try" compact>
			<p class="muted">The page did not load. The board and the inbox are one click away.</p>
			<nav class="rail-links" aria-label="Back to the app">
				<a class="rail-row" href={resolve('/')}>Work board <span class="muted" aria-hidden="true">↗</span></a>
				<a class="rail-row" href={resolve('/inbox')}>Inbox <span class="muted" aria-hidden="true">↗</span></a>
			</nav>
		</Card>
	</div>
</PageRail>
