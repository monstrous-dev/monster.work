<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { api } from '$lib/client/api';
	import { profileLabel } from '$lib/client/format';
	import type { WorkType } from '$lib/types';
	import Alert from '$lib/components/ui/Alert.svelte';
	import Badge from '$lib/components/ui/Badge.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Card from '$lib/components/ui/Card.svelte';
	import Select from '$lib/components/ui/Select.svelte';
	import Switch from '$lib/components/ui/Switch.svelte';
	import Textarea from '$lib/components/ui/Textarea.svelte';

	// One work type's controls: the delivery default, the processor's two behavior toggles, and
	// the cluster config override (JSON) that zeroshot reads before its bundled profile.

	let { data }: { data: { type: WorkType; error: string | null } } = $props();

	let deliveryLevel = $state<string>('leave-local');
	let autoRun = $state(true);
	let autoConfirm = $state(true);
	let timeoutMinutes = $state(20);
	let configText = $state('');
	let busy = $state(false);
	let error = $state<string | null>(null);
	let saved = $state<string | null>(null);

	$effect(() => {
		deliveryLevel = data.type.settings.deliveryLevel;
		autoRun = data.type.settings.autoRun;
		autoConfirm = data.type.settings.autoConfirm;
		timeoutMinutes = data.type.settings.timeoutMinutes;
		configText = JSON.stringify(data.type.config, null, '\t');
	});

	async function save(resetConfig = false) {
		busy = true;
		error = null;
		saved = null;
		try {
			let config: unknown | undefined;
			if (resetConfig) config = undefined;
			else {
				try {
					config = JSON.parse(configText);
				} catch {
					error = 'the cluster config is not valid JSON';
					return;
				}
			}
			const r = await api.saveWorkType(
				data.type.slug,
				{
					deliveryLevel,
					autoRun,
					autoConfirm,
					timeoutMinutes,
					...(resetConfig ? { resetConfig: true } : { config })
				},
				{ fetch }
			);
			saved = resetConfig ? 'Reset — the bundled config is back in charge.' : 'Saved.';
			await goto(resolve(`/work-types/${data.type.slug}`), { invalidateAll: true });
			void r;
		} catch (e) {
			error = e instanceof Error ? e.message : String(e);
		} finally {
			busy = false;
		}
	}
</script>

<svelte:head>
	<title>{data.type.label} · Work types · monster.work</title>
</svelte:head>

<div class="page">
	<header class="page-head">
		<span class="kicker">Work type</span>
		<h1 class="page-title">{data.type.label}</h1>
		<div class="page-sub">
			<span>{data.type.description}</span>
			<Badge variant="tag" tone="neutral">{profileLabel(data.type.key)}</Badge>
		</div>
	</header>

	{#if error}
		<Alert variant="destructive" role="alert">{error}</Alert>
	{/if}
	{#if saved}
		<Alert variant="ok" role="status">{saved}</Alert>
	{/if}

	<Card>
		<div class="settings-grid">
			<label class="ui-field">
				<span class="ui-field-label">Delivery default</span>
				<Select bind:value={deliveryLevel} disabled={busy}>
					<option value="leave-local">leave local</option>
					<option value="push">push</option>
				</Select>
				<span class="ui-help">
					Applied when work of this type is queued and the person never chose a delivery level.
				</span>
			</label>
			<div class="ui-field">
				<span class="ui-field-label">Processing</span>
				<div class="switch-rows">
					<Switch bind:checked={autoRun} label="Auto-run" />
					<span class="ui-help">The processor starts a run as soon as an item of this type is queued.</span>
					<Switch bind:checked={autoConfirm} label="Auto-confirm" />
					<span class="ui-help">The processor accepts the classifier's proposal without asking you.</span>
				</div>
			</div>
			<label class="ui-field">
				<span class="ui-field-label">Run timeout</span>
				<div class="folder-row">
					<input
						class="ui-input"
						type="number"
						min="5"
						max="120"
						bind:value={timeoutMinutes}
						disabled={busy}
						aria-label="Run timeout in minutes"
					/>
					<span class="ui-help-inline">minutes</span>
				</div>
				<span class="ui-help">The rope one cluster gets for a run before it is stopped (5–120 minutes).</span>
			</label>
		</div>
	</Card>

	<Card>
		<div class="ui-field">
			<span class="ui-field-label">
				Cluster config <Badge variant="tag" tone={data.type.configSource === 'override' ? 'warn' : 'neutral'}>
					{data.type.configSource === 'override' ? 'edited' : 'bundled'}
				</Badge>
			</span>
			<Textarea
				variant="bare"
				class="ui-textarea-mono config-editor"
				bind:value={configText}
				rows={16}
				aria-label="Cluster config JSON"
			></Textarea>
			<span class="ui-help">
				The zeroshot cluster config this type runs with. Saved as the override in
				<code>~/.monster.work/profiles</code> — zeroshot reads it before the bundled copy.
			</span>
		</div>
		<div class="inline" style="margin-top:12px">
			<Button type="button" disabled={busy} onclick={() => save(false)}>
				{busy ? 'Saving…' : 'Save changes'}
			</Button>
			<Button
				variant="outline"
				type="button"
				disabled={busy || data.type.configSource !== 'override'}
				onclick={() => save(true)}
			>
				Reset to bundled
			</Button>
		</div>
	</Card>
</div>
