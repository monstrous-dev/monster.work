<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
</script>

<svelte:head>
	<title>{page.status} · monster.work</title>
</svelte:head>

<div class="page-head">
	<span class="kicker">{page.status}</span>
	<h1 class="page-title">{page.error?.message ?? 'Something went wrong'}</h1>
	<p class="page-sub"><a href={resolve('/inbox')}>Back to the inbox</a></p>
</div>
