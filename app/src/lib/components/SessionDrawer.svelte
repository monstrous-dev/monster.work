<script lang="ts">
	import { api } from '$lib/client/api';
	import { timeAgo } from '$lib/client/format';
	import type { HomeSessionInfo } from '$lib/types';
	import Alert from '$lib/components/ui/Alert.svelte';
	import Badge from '$lib/components/ui/Badge.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Spinner from '$lib/components/ui/Spinner.svelte';

	// The sessions drawer: every conductor conversation, the active one flagged, each other one
	// resumable in place. Opening fetches fresh — sessions are created and settled elsewhere.

	let {
		open,
		onclose,
		onactivate
	}: {
		open: boolean;
		onclose: () => void;
		/** Resume a session file, or null for a blank chat. The caller reconnects the stream. */
		onactivate: (path: string | null) => void | Promise<void>;
	} = $props();

	let sessions = $state<HomeSessionInfo[]>([]);
	let loading = $state(false);
	let error = $state<string | null>(null);
	let busy = $state<string | null>(null);

	$effect(() => {
		if (open) void load();
	});

	async function load() {
		loading = true;
		error = null;
		try {
			sessions = (await api.homeSessions()).sessions;
		} catch (e) {
			error = e instanceof Error ? e.message : String(e);
		} finally {
			loading = false;
		}
	}

	async function resume(path: string | null) {
		busy = path ?? 'new';
		error = null;
		try {
			await onactivate(path);
		} finally {
			busy = null;
		}
	}

	function key(e: KeyboardEvent) {
		if (open && e.key === 'Escape') onclose();
	}
</script>

{#if open}
	<!-- eslint-disable-next-line svelte/no-static-event-handlers -- the backdrop is a click target, not a control -->
	<div class="ui-overlay" onclick={onclose} aria-hidden="true"></div>
	<div class="ui-sheet" role="dialog" aria-modal="true" aria-label="Sessions">
		<header class="sheet-head">
			<div>
				<span class="kicker">Chief</span>
				<h2 class="sheet-title">Sessions</h2>
			</div>
			<Button variant="outline" size="sm" type="button" onclick={onclose}>Close</Button>
		</header>
		<div class="sheet-actions">
			<Button variant="outline" type="button" disabled={busy !== null} onclick={() => resume(null)}>
				{busy === 'new' ? 'Starting…' : 'New chat'}
			</Button>
		</div>
		{#if loading}
			<p class="muted sheet-empty" style="display:flex;align-items:center;gap:8px"><Spinner /> Reading sessions…</p>
		{:else if error}
			<Alert variant="destructive" role="alert">{error}</Alert>
		{:else}
			<ul class="session-list" aria-label="Conductor sessions">
				{#each sessions as s (s.path)}
					<li class="session-row">
						<div class="session-main">
							<span class="session-preview">{s.firstMessage ?? '(empty conversation)'}</span>
							<span class="muted session-meta">
								{timeAgo(s.modified)} · {s.messageCount} message{s.messageCount === 1 ? '' : 's'}
							</span>
						</div>
						{#if s.active}
							<Badge variant="tag" tone="ok">active</Badge>
						{:else}
							<Button variant="outline" size="sm" type="button" disabled={busy !== null} onclick={() => resume(s.path)}>
								{busy === s.path ? 'Resuming…' : 'Resume'}
							</Button>
						{/if}
					</li>
				{:else}
					<p class="muted sheet-empty">No sessions yet — say something to the conductor first.</p>
				{/each}
			</ul>
		{/if}
	</div>
{/if}
<svelte:window onkeydown={key} />
