<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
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

<form class="card card-pad form" onsubmit={submit}>
	<label>
		Title
		<input bind:value={title} required minlength={3} maxlength={200} placeholder="Fix the login button on Safari" />
	</label>
	<label>
		Spec
		<textarea
			bind:value={spec}
			required
			minlength={10}
			rows="12"
			placeholder="What is wrong, what should change, how to verify it. Markdown is fine."></textarea>
	</label>

	<div class="grill">
		<div class="inline" style="justify-content:space-between">
			<span class="kicker">Not sure it is sharp enough?</span>
			<button class="btn" type="button" onclick={grill} disabled={!canGrill}>
				{grilling ? 'Grilling…' : 'Grill it first'}
			</button>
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
							<textarea bind:value={answers[i]} rows="2" placeholder="Your answer"></textarea>
						</label>
					</li>
				{/each}
			</ol>
			<div class="inline">
				<button class="btn primary" type="button" onclick={keepAnswers}>Add answers to the spec</button>
				<button class="btn" type="button" onclick={dropQuestions}>Discard</button>
			</div>
		{/if}
	</div>

	<div class="grid-2-col">
		<label>
			Profile <span class="muted">(the zeroshot cluster config; <code>default</code> lets the classifier choose)</span>
			<select bind:value={profile}>
				{#each ZEROSHOT_PROFILES as name (name)}
					<option value={name}>{name}</option>
				{/each}
			</select>
		</label>
		<label>
			Delivery <span class="muted">(how finished work leaves the machine)</span>
			<select bind:value={deliveryLevel}>
				{#each DELIVERY_LEVELS as level (level)}
					<option value={level}>{DELIVERY_LABEL[level]}</option>
				{/each}
			</select>
		</label>
	</div>
	<p class="muted" style="margin:0;font-size:13px">
		<code>default</code> is zeroshot's own default cluster config. A named profile must exist as a zeroshot cluster
		config (<code>zeroshot config list</code>) or as <code>~/.monster.work/profiles/&lt;name&gt;.json</code>. Leave
		local keeps the work in the project; push, pull request and ship wait for your approval after a passing run.
	</p>

	<label>
		Target project <span class="muted">(optional — the folder the cluster works in)</span>
		<input bind:value={targetProject} placeholder="E:/path/to/repo" />
	</label>

	{#if data.open.length > 0}
		<fieldset class="deps">
			<legend>
				<span class="kicker">Blocked by</span>
				<span class="muted">(optional — this item waits for those; it is never auto-started until they finish)</span>
			</legend>
			{#each data.open as item (item.publicId)}
				<label class="dep">
					<input type="checkbox" bind:group={blockedBy} value={item.publicId} />
					<span class="badge st-{item.status}">{statusLabel(item.status)}</span>
					<span>{item.title}</span>
					<span class="muted mono">{profileLabel(item.profile)}</span>
				</label>
			{/each}
		</fieldset>
	{/if}

	{#if error}
		<p class="notice error" role="alert">{error}</p>
	{/if}
	<div class="inline">
		<button class="btn primary" type="submit" disabled={submitting}>{submitting ? 'Filing…' : 'File work item'}</button>
		<a class="btn" href={resolve('/inbox')}>Cancel</a>
	</div>
</form>
