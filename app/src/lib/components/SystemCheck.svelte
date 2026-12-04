<script lang="ts">
	import { onMount } from 'svelte';
	import { ApiError, api, serverUrl } from '$lib/client/api';
	import { timeAgo } from '$lib/client/format';
	import Button from '$lib/components/ui/Button.svelte';
	import Mark from '$lib/components/ui/Mark.svelte';
	import Skeleton from '$lib/components/ui/Skeleton.svelte';
	import Table from '$lib/components/ui/Table.svelte';
	import type { CapabilityReport } from '$lib/types';

	// The system check, in two looks (gauntlet r4, D1): on /settings the VERDICT is the first
	// element — 18px "All 10 checks pass", or "2 of 10 checks fail" in the failure colour, with
	// "Checked just now · Re-check" beside it — and under it the probes as a compact table (probe ·
	// result · detail) where a failing row is the figure: foreground weight, its fix text in red.
	// No card around it and no header repeating the verdict. The other look (`line`) is the one
	// muted sentence inside the inbox's table header. Both read GET /api/capabilities on mount
	// (the server caches the probes for 30 s); Re-check asks for a fresh pass. A failure is put in
	// words — unreachable, unpaired, or refused by the server — and the line only appears once the
	// call has an answer either way.
	let { variant = 'page' }: { variant?: 'page' | 'line' } = $props();

	let report = $state<CapabilityReport | null>(null);
	let failure = $state<string | null>(null);
	let busy = $state(false);
	let unreachable = $state(false);

	async function check(fresh = false) {
		busy = true;
		failure = null;
		unreachable = false;
		try {
			report = await api.capabilities({ fresh });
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
	const age = $derived(report ? timeAgo(report.generatedAt) : '');
	/** The verdict in the app's own words: "All 10 checks pass", or "2 of 10 checks fail". */
	const verdict = $derived(
		report ? (report.ok ? `All ${report.checks.length} checks pass` : `${failed.length} of ${report.checks.length} checks fail`) : ''
	);
	/** The header line's form: a pass in one breath; a failure names the probes that failed (its age waits on Settings). */
	const line = $derived(
		report
			? report.ok
				? `${report.checks.length} checks pass, ${age}`
				: `${failed.length} of ${report.checks.length} checks fail${failed.length > 0 ? ` — ${failed.map((c) => c.label).join(', ')}` : ''}`
			: ''
	);

	onMount(() => {
		void check();
	});
</script>

{#if variant === 'line'}
	{#if failure}
		<span class="syscheck-line is-bad" role="status">
			<Mark tone="danger" />
			<span>{failure}</span>
			{#if unreachable}
				<a href={serverUrl()}>Open it →</a>
			{/if}
		</span>
	{:else if report}
		<span class="syscheck-line" role="status">
			<Mark tone={report.ok ? 'ok' : 'attention'} />
			<span>{line}</span>
		</span>
	{/if}
{:else}
	<section class="checks" aria-label="System check" aria-busy={busy}>
		{#if failure}
			<div class="checks-verdict">
				<h2 class="checks-title is-bad">{unreachable ? 'The local server is unreachable' : 'The system check could not run'}</h2>
				<span class="checks-meta muted">
					<Button variant="link" size="sm" type="button" onclick={() => check(true)} disabled={busy}>Re-check</Button>
					{#if unreachable}<a href={serverUrl()}>Open the local server</a>{/if}
				</span>
			</div>
			<p class="checks-foot muted">{failure}</p>
		{:else if report}
			<div class="checks-verdict">
				<h2 class="checks-title" class:is-bad={!report.ok}>{verdict}</h2>
				<span class="checks-meta muted">
					Checked {age}
					<span aria-hidden="true">·</span>
					<Button variant="link" size="sm" type="button" onclick={() => check(true)} disabled={busy}>Re-check</Button>
				</span>
			</div>
			<!-- probe · result · detail: a failing row is the figure — foreground weight, its fix text in red -->
			<Table caption="System check results" columns={['Probe', 'Result', 'Detail']}>
				{#each report.checks as c (c.key)}
					<tr class:is-fail={!c.ok}>
						<th scope="row">{c.label}</th>
						<td class="checks-result"><Mark tone={c.ok ? 'ok' : 'danger'} />{c.ok ? 'pass' : 'fail'}</td>
						<td class="mono">{c.detail ?? '—'}</td>
					</tr>
				{/each}
			</Table>
			<p class="checks-foot muted">Each line is a timeboxed probe of this machine — nothing leaves it.</p>
		{:else}
			<div class="checks-verdict">
				<h2 class="checks-title muted">Probing…</h2>
			</div>
			<Skeleton class="ui-skeleton-text" />
			<Skeleton class="ui-skeleton-text" />
		{/if}
	</section>
{/if}
