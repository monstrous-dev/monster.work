<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import Alert from '$lib/components/ui/Alert.svelte';
	import Badge from '$lib/components/ui/Badge.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Card from '$lib/components/ui/Card.svelte';
	import Tabs from '$lib/components/ui/Tabs.svelte';
	import Table from '$lib/components/ui/Table.svelte';
	import RegisterProjectModal from '$lib/components/RegisterProjectModal.svelte';
	import Input from '$lib/components/ui/Input.svelte';
	import Select from '$lib/components/ui/Select.svelte';
	import Spinner from '$lib/components/ui/Spinner.svelte';
	import Textarea from '$lib/components/ui/Textarea.svelte';
	import { statusBadge } from '$lib/components/ui/tones';
	import { api } from '$lib/client/api';
	import { DELIVERY_LABEL, DELIVERY_WIRED, profileLabel, statusLabel, timeAgo } from '$lib/client/format';
	import {
		ZEROSHOT_PROFILES,
		type BoardItem,
		type DeliveryLevel,
		type ProjectWithInsights,
		type ZeroshotProfile
	} from '$lib/types';

let { data }: { data: { open: BoardItem[]; projects: ProjectWithInsights[] } } = $props();

	// Registering a project without leaving the intake: the + button and the 'Register one' link
	// open the same dialog; a fresh project lands in the Target project select, picked.
	let registerOpen = $state(false);
	let freshProject = $state<ProjectWithInsights | null>(null);
	const projects = $derived.by(() => {
		if (!freshProject) return data.projects;
		const fp = freshProject;
		return [fp, ...data.projects.filter((p) => p.id !== fp.id)];
	});

	function onRegistered(registered: import('$lib/types').RegisteredProject) {
		registerOpen = false;
		// The registry answer is the enriched shape once the list refreshes; take it from there,
		// falling back to the bare row for the select's option.
		freshProject = { ...registered, activeItems: 0, totalItems: 0, doneItems: 0, failedItems: 0, runs: 0, failedRuns: 0, lastActivity: null };
		targetProject = registered.path;
	}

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

	// ——— The backlog page's three tabs (2026-12-08): backlog | new | ideate ———
	// `?tab=` lives in the address bar like the inbox's and the settings'; the default is the
	// backlog itself — the page IS the backlog. `new` is the filing form below; `ideate` is the
	// scratchpad whose grilled idea moves into the form as a draft.
	const BACKLOG_TABS = ['backlog', 'new', 'ideate'] as const;
	type BacklogTab = (typeof BACKLOG_TABS)[number];
	const DEFAULT_TAB: BacklogTab = 'backlog';
	const BACKLOG_TAB_LABEL: Record<BacklogTab, string> = { backlog: 'Backlog', new: 'New', ideate: 'Ideate' };

	function parseTab(raw: string | null | undefined): BacklogTab {
		return (BACKLOG_TABS as readonly string[]).includes(raw ?? '') ? (raw as BacklogTab) : DEFAULT_TAB;
	}

	const tab = $derived(parseTab(page.url.searchParams.get('tab')));

	function go(next: BacklogTab) {
		if (next === tab) return;
		// eslint-disable-next-line svelte/no-navigation-without-resolve -- the path is already resolved
		void goto(`${resolve('/inbox/new')}${next === DEFAULT_TAB ? '' : `?tab=${next}`}`, { keepFocus: true, noScroll: true });
	}

	const backlogTabs = $derived(BACKLOG_TABS.map((t) => ({ value: t, label: BACKLOG_TAB_LABEL[t] })));

	// ——— the ideate scratchpad ———
	let idea = $state('');
	let ideaQuestions = $state<string[] | null>(null);
	let ideaAnswers = $state<string[]>([]);

	const canGrillIdea = $derived(idea.trim().length >= 10 && !grilling);

	async function grillIdea() {
		grilling = true;
		error = null;
		try {
			const r = await api.grill({ spec: idea });
			ideaQuestions = r.questions;
			ideaAnswers = r.questions.map(() => '');
		} catch (e) {
			error = e instanceof Error ? e.message : String(e);
		} finally {
			grilling = false;
		}
	}

	/** The idea's flight into the form: the rough words plus the grilled answers become the spec. */
	function moveToNew() {
		const qa = (ideaQuestions ?? [])
			.map((q, i) => {
				const a = (ideaAnswers[i] ?? '').trim();
				return a ? `- ${q}\n  ${a}` : `- ${q} (unanswered)`;
			})
			.join('\n');
		spec = [idea.trim(), ...(qa ? ['## Questions worth answering', qa] : [])].join('\n');
		if (!title.trim()) {
			const first = idea.trim().split(/[.!?\n]/)[0] ?? '';
			title = first.slice(0, 80);
		}
		idea = '';
		ideaQuestions = null;
		ideaAnswers = [];
		void go('new');
	}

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
	<title>Backlog · monster.work</title>
</svelte:head>

<header class="page-head page-head-row">
	<div>
		<span class="kicker">Backlog</span>
		<h1 class="page-title">Backlog</h1>
		<p class="page-sub">
			Everything filed and not yet done, the form for new work, and a scratchpad for ideas. The background processor
			classifies what you file and starts a run on its own.
		</p>
	</div>
	<Button variant="outline" type="button" onclick={() => (registerOpen = true)}>
		<svg
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="1.75"
			stroke-linecap="round"
			stroke-linejoin="round"
			aria-hidden="true"
		>
			<path d="M12 5v14M5 12h14" />
		</svg>
		New project
	</Button>
</header>

<RegisterProjectModal open={registerOpen} onregistered={onRegistered} onclose={() => (registerOpen = false)} />

<Tabs
	class="backlog-tabs"
	label="Backlog tabs"
	controls="backlog-panel"
	value={tab}
	items={backlogTabs}
	onselect={(next) => go(next as BacklogTab)}
/>

<div id="backlog-panel" class="backlog-panel" role="tabpanel" aria-labelledby="tab-{tab}" tabindex="-1">
	{#if tab === 'backlog'}
		<section class="settings-section" aria-label="Open work">
			<span class="kicker">Open work</span>
			{#if data.open.length === 0}
				<p class="read-line muted">The backlog is clear — nothing filed. <b>New</b> files the first one.</p>
			{:else}
				<Table
					class="ui-table-compact"
					caption="Open work"
					columns={['Item', 'Project', 'Profile', 'Status', 'Filed']}
				>
					{#each data.open as item (item.publicId)}
						<tr>
							<td>
								<a href={resolve(`/work/${item.publicId}`)} title={item.title}>{item.title}</a>
							</td>
							<td class="muted">{item.targetProject ?? '—'}</td>
							<td class="muted">{item.profile ?? 'default'}</td>
							<td><Badge variant="tag" tone={statusBadge(item.status).tone}>{statusLabel(item.status)}</Badge></td>
							<td class="ui-num muted">{timeAgo(item.createdAt)}</td>
						</tr>
					{/each}
				</Table>
			{/if}
		</section>
	{:else if tab === 'ideate'}
		<Card class="ideate-card">
			<span class="kicker">Ideate</span>
			<label class="ui-field">
				<span class="ui-field-label">A rough idea, in plain words — half a sentence is enough</span>
				<Textarea
					bind:value={idea}
					rows={4}
					autoGrow
					placeholder="Something like: the tokens page feels crowded on mobile…"
				/>
			</label>
			<div class="inline">
				<Button type="button" disabled={!canGrillIdea} onclick={grillIdea}>
					{grilling ? 'Thinking…' : 'Grill this idea'}
				</Button>
				{#if ideaQuestions}
					<Button variant="outline" type="button" onclick={moveToNew}>Move to New as a draft</Button>
				{/if}
			</div>
			{#if ideaQuestions}
				<ol class="pipeline">
					{#each ideaQuestions as q, i (q)}
						<li>
							<span class="ui-num">{String(i + 1).padStart(2, '0')}</span>
							<div>
								<b>{q}</b>
								<input
									class="ideate-answer"
									bind:value={ideaAnswers[i]}
									autoComplete="off"
									placeholder="Your answer — optional"
									aria-label={`Answer to: ${q}`}
								/>
							</div>
						</li>
					{/each}
				</ol>
			{/if}
		</Card>
	{:else}
		<div class="intake-grid">
	<Card as="form" class="ui-form" onsubmit={submit}>
		<div class="form-grid">
			<div class="form-col">
				<label class="ui-field">
					<span class="ui-field-label">Title</span>
					<Input
						bind:value={title}
						required
						minlength={3}
						maxlength={200}
						placeholder="Fix the login button on Safari"
					/>
				</label>
				<label class="ui-field">
					<span class="ui-field-label">Spec</span>
					<Textarea
						bind:value={spec}
						required
						minlength={10}
						rows={8}
						autoGrow
						class="ui-textarea-mono"
						placeholder="What is wrong, what should change, how you will know it is fixed."
					/>
				</label>

				<div class="grill">
					<div class="inline" style="justify-content:space-between">
						<span class="kicker">Not sure it is sharp enough?</span>
						<Button variant="outline" size="sm" type="button" onclick={grill} disabled={!canGrill}>
							{grilling ? 'Grilling' : 'Grill it first'}
							{#if grilling}<Spinner variant="dots" label="Grilling" />{/if}
						</Button>
					</div>
					<p class="muted" style="margin:0;font-size:12px">
						Asks the pi runtime what is missing or vague, before anything is filed.
					</p>
					{#if questions}
						<ol class="grill-list">
							{#each questions as q, i (q)}
								<li>
									<label>
										{q}
										<Textarea bind:value={answers[i]} rows={2} autoGrow maxHeight={160} placeholder="Your answer" />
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
			</div>

			<div class="form-col">
				<label class="ui-field">
					<span class="ui-field-label">Profile</span>
					<Select bind:value={profile}>
						{#each ZEROSHOT_PROFILES as name (name)}
							<option value={name}>{name}</option>
						{/each}
					</Select>
					<span class="ui-help">The zeroshot cluster config. <code>default</code> lets the classifier choose.</span>
				</label>
				<label class="ui-field">
					<span class="ui-field-label">Delivery</span>
					<Select bind:value={deliveryLevel}>
						{#each DELIVERY_WIRED as level (level)}
							<option value={level}>{DELIVERY_LABEL[level]}</option>
						{/each}
					</Select>
					<span class="ui-help">
						How finished work leaves the machine. Push waits for your approval after a passing run, then commits and
						pushes to the project's upstream.
					</span>
				</label>
				<label class="ui-field">
					<span class="ui-field-label">Target project</span>
					<Select bind:value={targetProject}>
						<option value="">None — decide later</option>
						{#each projects as p (p.id)}
							<option value={p.path}>{p.name}</option>
						{/each}
					</Select>
					<span class="ui-help">
						Optional — work only runs in registered folders. <button class="link-btn" type="button" onclick={() => (registerOpen = true)}>Register one</button> if it is missing.
					</span>
				</label>

				{#if data.open.length > 0}
					{@const statuses = [...new Set(data.open.map((i) => i.status))]}
					<fieldset class="deps">
						<legend><span class="kicker">Blocked by</span></legend>
						<span class="ui-help">
							Optional — this item waits for those; it is never auto-started until they finish.
						</span>
						<!-- the chip per row only when the blockers' statuses differ; when they all share one status,
						     one line says it and the rows keep the title (gauntlet r4, F2) -->
						{#if statuses.length === 1}
							<p class="dep-summary muted">
								{data.open.length} open item{data.open.length === 1 ? '' : 's'} · all {statusLabel(statuses[0])}
							</p>
						{/if}
						<div class="dep-list" class:has-chips={statuses.length > 1}>
							<!-- each row is a disclosure (C1): a truncated title unfolds in place when opened -->
							{#each data.open as item (item.publicId)}
								<details class="dep" title={item.title}>
									<summary>
										<input
											type="checkbox"
											class="ui-check"
											bind:group={blockedBy}
											value={item.publicId}
											aria-label={`Blocked by ${item.title}`}
											onclick={(e) => e.stopPropagation()}
										/>
										{#if statuses.length > 1}
											{@const badge = statusBadge(item.status)}
											<Badge variant={badge.variant} tone={badge.tone} class="dep-slot">
												{statusLabel(item.status)}
											</Badge>
										{/if}
										<span class="dep-title">{item.title}</span>
										<span class="muted mono dep-meta">{profileLabel(item.profile)}</span>
									</summary>
									<div class="dep-full">{item.title}</div>
								</details>
							{/each}
						</div>
					</fieldset>
				{/if}
			</div>
		</div>

		{#if error}
			<Alert variant="destructive" role="alert">{error}</Alert>
		{/if}
		<div class="form-actions">
			<Button type="submit" disabled={submitting}>
				{submitting ? 'Filing' : 'File work item'}
				{#if submitting}<Spinner variant="dots" label="Filing" />{/if}
			</Button>
			<Button variant="outline" href={resolve('/inbox')}>Cancel</Button>
		</div>
	</Card>

	<aside class="intake-aside">
		<Card kicker="What happens next">
			{#snippet icon()}
				<svg
					width="14"
					height="14"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="1.75"
					stroke-linecap="round"
					stroke-linejoin="round"
					aria-hidden="true"
				>
					<path d="M5 12h14M13 6l6 6-6 6" />
				</svg>
			{/snippet}
			<ol class="pipeline">
				<li>
					<span class="ui-num">01</span>
					<div><b>Classify</b><span>pi reads the spec and proposes a work type.</span></div>
				</li>
				<li>
					<span class="ui-num">02</span>
					<div>
						<b>Confirm</b><span>A sound proposal confirms itself; a thin one waits for your pick in Urgent.</span>
					</div>
				</li>
				<li>
					<span class="ui-num">03</span>
					<div><b>Queue</b><span>The item joins the single-file queue, newest first, untouched first.</span></div>
				</li>
				<li>
					<span class="ui-num">04</span>
					<div><b>Run</b><span>zeroshot executes it in the target folder; the receipt lands on the item.</span></div>
				</li>
			</ol>
		</Card>
		<Card kicker="Tips" compact>
			<ul class="tips">
				<li>
					Not sure it is sharp enough? <b>Grill it first</b> — pi asks the questions whose answers change the work.
				</li>
				<li>Pick a registered project; its folder is where the cluster runs.</li>
				<li>Anything beyond <code>leave-local</code> pauses for your yes before it leaves the machine.</li>
			</ul>
		</Card>
		</aside>
		</div>
	{/if}
</div>
