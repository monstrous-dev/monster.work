<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { api } from '$lib/client/api';
	import { timeAgo } from '$lib/client/format';
	import type { HomeSessionInfo } from '$lib/types';
	import Alert from '$lib/components/ui/Alert.svelte';
	import Badge from '$lib/components/ui/Badge.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Card from '$lib/components/ui/Card.svelte';
	import Table from '$lib/components/ui/Table.svelte';
	import PageRail from '$lib/components/PageRail.svelte';

	// Every conductor conversation, one row each: what it was about, when it moved, how big it got,
	// and whether it is the one on the conductor right now. Resume hands the session to the
	// chief workbench; New chat starts a blank one there.

	let { data }: { data: { sessions: HomeSessionInfo[]; error: string | null } } = $props();

	let busyPath = $state<string | 'new' | null>(null);
	let error = $derived(data.error);

	async function resume(s: HomeSessionInfo) {
		busyPath = s.path;
		error = null;
		try {
			await api.activateHomeSession({ path: s.path }, { fetch });
			await goto(resolve('/chief'));
		} catch (e) {
			error = e instanceof Error ? e.message : String(e);
		} finally {
			busyPath = null;
		}
	}

	async function startNew() {
		busyPath = 'new';
		error = null;
		try {
			await api.activateHomeSession({ fresh: true }, { fetch });
			await goto(resolve('/chief'));
		} catch (e) {
			error = e instanceof Error ? e.message : String(e);
		} finally {
			busyPath = null;
		}
	}
</script>

<svelte:head>
	<title>Sessions · monster.work</title>
</svelte:head>

<header class="page-head">
	<h1 class="page-title">Sessions</h1>
</header>

{#if error}
	<Alert variant="destructive" role="alert">{error}</Alert>
{/if}

{#if data.sessions.length === 0}
	<div class="page-sub">
		<span>No sessions yet — say something to the Chief first, and it lands here.</span>
	</div>
{:else}
	<Table columns={['Conversation', 'Started', 'Last activity', 'Messages', '']} caption="All conductor sessions">
		{#each data.sessions as s (s.path)}
			<tr>
				<td>
					<!-- active is a mark on the row, not a column: a column that is empty for every
						     inactive session is 150px of dashes (grouping audit 2026-12-06) -->
					{s.firstMessage ?? '(empty conversation)'}
					{#if s.active}<Badge variant="tag" tone="ok">active</Badge>{/if}
				</td>
				<td>{timeAgo(s.created)}</td>
				<td>{timeAgo(s.modified)}</td>
				<td>{s.messageCount}</td>
				<td>
					{#if !s.active}
						<Button variant="outline" size="sm" type="button" disabled={busyPath !== null} onclick={() => resume(s)}>
							{busyPath === s.path ? 'Resuming…' : 'Resume'}
						</Button>
					{/if}
				</td>
			</tr>
		{/each}
	</Table>
{/if}

<PageRail label="Start a conversation">
	<div class="rail">
		<Card kicker="New conversation" compact>
			<p class="muted">Every conversation with the Chief. Resume one, or start fresh.</p>
			<Button variant="outline" size="sm" type="button" disabled={busyPath !== null} onclick={startNew}>
				{busyPath === 'new' ? 'Starting…' : 'New chat'}
			</Button>
		</Card>
	</div>
</PageRail>
