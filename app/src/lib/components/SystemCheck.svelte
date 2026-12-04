<script lang="ts">
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';
	import { ApiError, api, serverUrl } from '$lib/client/api';
	import { timeAgo } from '$lib/client/format';
	import Alert from '$lib/components/ui/Alert.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Card from '$lib/components/ui/Card.svelte';
	import Mark from '$lib/components/ui/Mark.svelte';
	import Skeleton from '$lib/components/ui/Skeleton.svelte';
	import Table from '$lib/components/ui/Table.svelte';
	import type { CapabilityReport } from '$lib/types';

	// The system check, in two looks: the full card on /settings and a compact strip on /inbox.
	// Both read GET /api/capabilities on mount (the server caches the probes for 30 s); Re-check
	// asks for a fresh pass. A failure is put in words — unreachable, unpaired, or refused by the
	// server — and the strip only appears once the call has an answer either way. The call never
	// prompts for a pairing token: the page that owns the data does that.
	let { variant = 'card' }: { variant?: 'card' | 'strip' } = $props();

	let report = $state<CapabilityReport | null>(null);
	let failure = $state<string | null>(null);
	let busy = $state(false);
	let unreachable = $state(false);

	async function check(fresh = false) {
		busy = true;
		failure = null;
		unreachable = false;
		try {
			report = await api.capabilities({ fresh, pair: false });
		} catch (e) {
			report = null;
			const described = describe(e);
			failure = described.message;
			unreachable = described.unreachable;
		} finally {
			busy = false;
		}
	}

	function describe(e: unknown): { message: string; unreachable: boolean } {
		if (e instanceof ApiError) {
			if (e.status === 401)
				return {
					message: 'Not paired — paste the pairing token from the local server’s Settings page.',
					unreachable: false
				};
			if (e.status === 403)
				return { message: 'Refused — this local server does not allow the hosted app origin yet. Set it with APP_ORIGIN on the server.', unreachable: false };
			return { message: `System check failed (${e.status}): ${e.message}`, unreachable: false };
		}
		return { message: 'Local server unreachable — launch it.', unreachable: true };
	}

	const failed = $derived(report ? report.checks.filter((c) => !c.ok) : []);
	const summary = $derived(
		report
			? report.ok
				? `All ${report.checks.length} checks pass`
				: `${failed.length} of ${report.checks.length} need attention`
			: ''
	);

	onMount(() => {
		void check();
	});
</script>

{#if variant === 'strip'}
	{#if failure}
		<div class="syscheck bad" role="status">
			<Mark tone="danger" />
			<span>{failure}</span>
			{#if unreachable}
				<a href={serverUrl()}>Open it →</a>
			{/if}
		</div>
	{:else if report}
		<div class="syscheck {report.ok ? 'good' : 'warn'}" role="status">
			<Mark tone={report.ok ? 'ok' : 'attention'} />
			<span>
				System check: <strong>{summary}</strong>{#if failed.length > 0}
					{' '}— {failed.map((c) => c.label).join(', ')}{/if}
				<span class="syscheck-age">· {timeAgo(report.generatedAt)}</span>
			</span>
			<a href={resolve('/settings')}>Details</a>
		</div>
	{/if}
{:else}
	<Card
		class="syscheck-card"
		kicker="System check"
		description="Is everything installed? Each line is a timeboxed probe of this machine — nothing leaves it."
		aria-busy={busy}
		aria-label="System check"
	>
		{#snippet actions()}
			<Button variant="outline" size="sm" type="button" onclick={() => check(true)} disabled={busy}>Re-check</Button>
		{/snippet}
		<div class="stack">
			{#if failure}
				<Alert variant="destructive" role="alert">
					{failure}
					{#if unreachable}
						<a href={serverUrl()}>Open the local server</a>
					{/if}
				</Alert>
			{:else if report}
				<Alert variant={report.ok ? 'ok' : 'default'}>
					{summary}. Checked {timeAgo(report.generatedAt)}.
					{#if failed.length > 0}
						Needs attention: {failed.map((c) => c.label).join(', ')}.
					{/if}
				</Alert>
				<Table caption="System check results" columns={['Check', 'Detail']}>
					{#each report.checks as c (c.key)}
						<!-- a passing probe: a small muted check. A failing one: the red mark and red words. -->
						<tr>
							<th scope="row" class:is-fail={!c.ok}>
								<Mark tone={c.ok ? 'ok' : 'danger'} />
								{c.label}
							</th>
							<td class="mono" class:is-fail={!c.ok}>{c.detail}</td>
						</tr>
					{/each}
				</Table>
			{:else}
				<p class="muted" aria-busy="true">Probing…</p>
				<Skeleton class="ui-skeleton-text" />
				<Skeleton class="ui-skeleton-text" />
			{/if}
		</div>
	</Card>
{/if}
