<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import Alert from '$lib/components/ui/Alert.svelte';
	import Badge from '$lib/components/ui/Badge.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Card from '$lib/components/ui/Card.svelte';
	import Input from '$lib/components/ui/Input.svelte';
	import Select from '$lib/components/ui/Select.svelte';
	import Spinner from '$lib/components/ui/Spinner.svelte';
	import Textarea from '$lib/components/ui/Textarea.svelte';
	import { statusBadge } from '$lib/components/ui/tones';
	import { api } from '$lib/client/api';
	import { DELIVERY_LABEL, profileLabel, statusLabel } from '$lib/client/format';
	import {
		DELIVERY_LEVELS,
		ZEROSHOT_PROFILES,
		type BoardItem,
		type DeliveryLevel,
		type ZeroshotProfile
	} from '$lib/types';

	let { data }: { data: { open: BoardItem[] } } = $props();

	let title = $state('');
	let spec = $state('');
	let targetProject = $state('');
	let profile = $state<ZeroshotProfile>('default');
	let deliveryLevel = $state<DeliveryLevel>('leave-local');
	let blockedBy = $state<string[]>([]);
	let submitting = $state(false);
	let error = $state<string | null>(null);

	// "Grill it first" (ADR-0020): before filing, a short-lived pi session reads the request and
	// returns 3–5 questions. Answers that get filled in are appended to the spec under "Answers".
	// Optional, and only once the spec is long enough to file.
	let grilling = $state(false);
	let questions = $state<string[] | null>(null);
	let answers = $state<string[]>([]);

	const canGrill = $derived(spec.trim().length >= 10 && !grilling && !submitting);

	async function grill() {
		grilling = true;
		error = null;
		try {
			const r = await api.grill({ title: title || undefined, spec });
			questions = r.questions;
			answers = r.questions.map(() => '');
		} catch (e) {
			error = e instanceof Error ? e.message : String(e);
		} finally {
			grilling = false;
		}
	}

	function keepAnswers() {
		if (!questions) return;
		const kept = questions.flatMap((q, i) => {
			const a = (answers[i] ?? '').trim();
			return a ? [`**${q}**\n${a}`] : [];
		});
		if (kept.length > 0) spec = `${spec.trimEnd()}\n\n### Answers from grilling\n\n${kept.join('\n\n')}\n`;
		questions = null;
		answers = [];
	}

	function dropQuestions() {
		questions = null;
		answers = [];
	}

	// POST /api/intake — THE intake contract, validated again on the server (title >= 3, spec >= 10).
	// Filing lands on the item's page, where the classification proposal shows up as the processor picks it up.
	async function submit(e: SubmitEvent) {
		e.preventDefault();
		submitting = true;
		error = null;
		try {
			const item = await api.createIntake({
				title,
				spec,
				targetProject: targetProject || undefined,
				profile,
				deliveryLevel,
				blockedBy: blockedBy.length > 0 ? blockedBy : undefined
			});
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
	<p class="page-sub">
		A title, the work in plain words, and — optionally — the folder zeroshot should run in. The background processor
		classifies it and starts a run on its own.
	</p>
</header>

<Card as="form" class="ui-form" onsubmit={submit}>
	<label class="ui-field">
		<span class="ui-field-label">Title</span>
		<Input bind:value={title} required minlength={3} maxlength={200} placeholder="Fix the login button on Safari" />
	</label>
	<label class="ui-field">
		<span class="ui-field-label">Spec</span>
		<Textarea
			bind:value={spec}
			required
			minlength={10}
			rows={12}
			class="ui-textarea-mono"
			placeholder="What is wrong, what should change, how to verify it. Markdown is fine."
		/>
	</label>

	<div class="grill">
		<div class="inline" style="justify-content:space-between">
			<span class="kicker">Not sure it is sharp enough?</span>
			<Button variant="outline" type="button" onclick={grill} disabled={!canGrill}>
				{grilling ? 'Grilling' : 'Grill it first'}
				{#if grilling}<Spinner variant="dots" label="Grilling" />{/if}
			</Button>
		</div>
		<p class="muted" style="margin:0;font-size:13px">
			Asks the pi runtime what is missing or vague, before anything is filed.
		</p>
		{#if questions}
			<ol class="grill-list">
				{#each questions as q, i (q)}
					<li>
						<label>
							{q}
							<Textarea bind:value={answers[i]} rows={2} placeholder="Your answer" />
						</label>
					</li>
				{/each}
			</ol>
			<div class="inline">
				<Button type="button" onclick={keepAnswers}>Add answers to the spec</Button>
				<Button variant="outline" type="button" onclick={dropQuestions}>Discard</Button>
			</div>
		{/if}
	</div>

	<div class="grid-2-col">
		<label class="ui-field">
			<span class="ui-field-label">
				Profile
				<span class="ui-hint">(the zeroshot cluster config; <code>default</code> lets the classifier choose)</span>
			</span>
			<Select bind:value={profile}>
				{#each ZEROSHOT_PROFILES as name (name)}
					<option value={name}>{name}</option>
				{/each}
			</Select>
		</label>
		<label class="ui-field">
			<span class="ui-field-label">
				Delivery
				<span class="ui-hint">(how finished work leaves the machine)</span>
			</span>
			<Select bind:value={deliveryLevel}>
				{#each DELIVERY_LEVELS as level (level)}
					<option value={level}>{DELIVERY_LABEL[level]}</option>
				{/each}
			</Select>
		</label>
	</div>
	<p class="muted" style="margin:0;font-size:13px">
		<code>default</code> is zeroshot's own default cluster config. A named profile must exist as a zeroshot cluster
		config (<code>zeroshot config list</code>) or as <code>~/.monster.work/profiles/&lt;name&gt;.json</code>. Leave
		local keeps the work in the project; push, pull request and ship wait for your approval after a passing run.
	</p>

	<label class="ui-field">
		<span class="ui-field-label">
			Target project
			<span class="ui-hint">(optional — the folder the cluster works in)</span>
		</span>
		<Input bind:value={targetProject} placeholder="E:/path/to/repo" />
	</label>

	{#if data.open.length > 0}
		<fieldset class="deps">
			<legend>
				<span class="kicker">Blocked by</span>
				<span class="ui-hint">(optional — this item waits for those; it is never auto-started until they finish)</span>
			</legend>
			{#each data.open as item (item.publicId)}
				{@const badge = statusBadge(item.status)}
				<label class="dep">
					<input type="checkbox" class="ui-check" bind:group={blockedBy} value={item.publicId} />
					<Badge variant={badge.variant} tone={badge.tone} class="dep-slot">{statusLabel(item.status)}</Badge>
					<span class="dep-title">{item.title}</span>
					<span class="muted mono dep-meta">{profileLabel(item.profile)}</span>
				</label>
			{/each}
		</fieldset>
	{/if}

	{#if error}
		<Alert variant="destructive" role="alert">{error}</Alert>
	{/if}
	<div class="inline">
		<Button type="submit" disabled={submitting}>
			{submitting ? 'Filing' : 'File work item'}
			{#if submitting}<Spinner variant="dots" label="Filing" />{/if}
		</Button>
		<Button variant="outline" href={resolve('/inbox')}>Cancel</Button>
	</div>
</Card>
