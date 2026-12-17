<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import Alert from '$lib/components/ui/Alert.svelte';
	import Badge from '$lib/components/ui/Badge.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Card from '$lib/components/ui/Card.svelte';
	import PageRail from '$lib/components/PageRail.svelte';
	import Tabs from '$lib/components/ui/Tabs.svelte';
	import Table from '$lib/components/ui/Table.svelte';
	import RegisterProjectModal from '$lib/components/RegisterProjectModal.svelte';
	import Input from '$lib/components/ui/Input.svelte';
	import Spinner from '$lib/components/ui/Spinner.svelte';
	import Textarea from '$lib/components/ui/Textarea.svelte';
	import { statusBadge } from '$lib/components/ui/tones';
	import { api } from '$lib/client/api';
	import { DELIVERY_LABEL, profileLabel, statusLabel, timeAgo } from '$lib/client/format';
	import { composeSpecFields, deriveTitle } from '$lib/spec-fields';
	import ProjectPicker from '$lib/components/ProjectPicker.svelte';
	import {
		DELIVERY_LEVELS,
		ZEROSHOT_PROFILES,
		type BoardItem,
		type DeliveryLevel,
		type ProjectWithInsights,
		type SfeAssignment,
		type SfeKind,
		type ToolsState,
		type ZeroshotProfile
	} from '$lib/types';

	let { data }: { data: { open: BoardItem[]; projects: ProjectWithInsights[]; tools?: ToolsState | null } } = $props();

	// Registering a project without leaving the intake: the + button and the 'Register one' link
	// open the same dialog; a fresh project lands in the Target project select, picked.
	let registerOpen = $state(false);
	let pickerOpen = $state(false);
	let freshProject = $state<ProjectWithInsights | null>(null);
	const projects = $derived.by(() => {
		if (!freshProject) return data.projects;
		const fp = freshProject;
		return [fp, ...data.projects.filter((p) => p.id !== fp.id)];
	});

	function pickProject(p: import('$lib/types').ProjectWithInsights) {
		targetProject = p.path;
		pickerOpen = false;
	}

	function onRegistered(registered: import('$lib/types').RegisteredProject) {
		registerOpen = false;
		// The registry answer is the enriched shape once the list refreshes; take it from there,
		// falling back to the bare row for the select's option.
		freshProject = {
			...registered,
			activeItems: 0,
			totalItems: 0,
			doneItems: 0,
			failedItems: 0,
			runs: 0,
			failedRuns: 0,
			lastActivity: null
		};
		targetProject = registered.path;
	}

	let title = $state('');
	// The structured spec (2026-12-08): Goal, Requirements, Criteria — composed into the item's
	// spec on file/grill. The title is optional: derived from the goal, and the LLM can suggest a
	// better one later (it lands on the work item).
	let goal = $state('');
	let requirements = $state('');
	let criteria = $state('');
	let grillNotes = $state('');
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

	const specText = $derived(
		composeSpecFields({ goal, requirements, criteria }) +
			(grillNotes.trim() ? `\n\n## Grill notes\n${grillNotes.trim()}` : '')
	);
	const canGrill = $derived(specText.trim().length >= 10 && !grilling && !submitting);
	const filedTitle = $derived(title.trim() || deriveTitle(goal));

	// ——— The SFE tool (2026-12-15) ———
	// When on, the New form previews (and intake assigns) the Surface · Core Feature · Entity from
	// the project map; when off, grilling asks the person for it and the manual fields keep it.
	const sfeEnabled = $derived(data.tools?.tools.find((t) => t.key === 'sfe')?.enabled ?? false);
	const selectedProject = $derived(projects.find((p) => p.path === targetProject) ?? null);
	let sfeSurface = $state('');
	let sfeFeature = $state('');
	let sfeEntity = $state('');
	let sfePreview = $state<SfeAssignment | null>(null);
	let sfePreviewBusy = $state(false);
	let sfePreviewNote = $state('');
	let sfeNodes = $state<Array<{ id: string; kind: SfeKind; name: string }>>([]);
	let previewSeq = 0;
	const surfaceOptions = $derived(sfeNodes.filter((n) => n.kind === 'surface').map((n) => n.name));
	const featureOptions = $derived(sfeNodes.filter((n) => n.kind === 'feature').map((n) => n.name));
	const entityOptions = $derived(sfeNodes.filter((n) => n.kind === 'entity').map((n) => n.name));

	// A short debounce so typing the goal does not fire an assign call per keystroke. The server's
	// assignSfe is the same deterministic function intake runs, so the preview matches the saved item.
	$effect(() => {
		if (!sfeEnabled) {
			sfePreview = null;
			sfePreviewBusy = false;
			sfePreviewNote = '';
			return;
		}
		const project = targetProject;
		const spec = specText;
		const head = filedTitle;
		if (!project || spec.trim().length < 10) {
			sfePreview = null;
			sfePreviewBusy = false;
			sfePreviewNote = project
				? 'Write the goal — the tool assigns the SFE from the project map.'
				: 'Pick a target project — the tool assigns the SFE automatically.';
			return;
		}
		const seq = ++previewSeq;
		sfePreviewBusy = true;
		const timer = setTimeout(async () => {
			try {
				const r = await api.assignSfe({ targetProject: project, title: head, spec });
				if (seq !== previewSeq) return;
				sfePreview = r.assignment;
				sfePreviewNote = r.scanned
					? `Map scanned in ${r.durationMs} ms`
					: r.map.generatedAt
						? "From the project's fresh map"
						: 'No composition map yet';
			} catch (e) {
				if (seq === previewSeq) {
					sfePreview = null;
					sfePreviewNote = e instanceof Error ? e.message : String(e);
				}
			} finally {
				if (seq === previewSeq) sfePreviewBusy = false;
			}
		}, 500);
		return () => clearTimeout(timer);
	});

	// Tool off: read the project's existing map (if any) so the manual SFE fields can suggest names.
	$effect(() => {
		if (sfeEnabled || !selectedProject) {
			sfeNodes = [];
			return;
		}
		const id = selectedProject.id;
		let alive = true;
		void api
			.projectSfe(id)
			.then((r) => {
				if (alive) sfeNodes = (r.map?.nodes ?? []).map((n) => ({ id: n.id, kind: n.kind, name: n.name }));
			})
			.catch(() => {
				if (alive) sfeNodes = [];
			});
		return () => {
			alive = false;
		};
	});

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
		void goto(`${resolve('/inbox/new')}${next === DEFAULT_TAB ? '' : `?tab=${next}`}`, {
			keepFocus: true,
			noScroll: true
		});
	}

	// ——— the New tab starts with a project ———
	// New work runs in a registered folder: entering the New tab with no project selected fires
	// the pick-a-project modal first (search, recent chips, browse-and-register). It fires once
	// per visit — dismissing it leaves the form open, where the Target project chip can pick one.
	let projectModal = $state(false);
	let promptedForNew = $state(false);

	$effect(() => {
		if (tab !== 'new') {
			promptedForNew = false;
			return;
		}
		if (promptedForNew) return;
		promptedForNew = true;
		if (!targetProject) projectModal = true;
	});

	/** A pick inside the project-first modal: select it and close the modal. */
	function pickFirstProject(p: ProjectWithInsights) {
		pickProject(p);
		projectModal = false;
	}

	/** The way out of the modal with nothing picked yet: straight into the register form. */
	function registerFirst() {
		projectModal = false;
		registerOpen = true;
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
		// the draft lands in the structured fields: the idea is the goal, the Q&A the requirements
		goal = idea.trim();
		requirements = qa;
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
			const r = await api.grill({ title: filedTitle, spec: specText, targetProject: targetProject || undefined });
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
			return a ? `**${q}** — ${a}` : [];
		});
		if (kept.length > 0) grillNotes = [grillNotes.trim(), ...kept].filter(Boolean).join('\n\n');
		// Tool off: the grilling asked which Surface / Core Feature / Entity this touches. When the
		// person answered with one of the map's names, prefill the manual SFE fields with it.
		if (!sfeEnabled && sfeNodes.length > 0) {
			const text = answers.join(' ').toLowerCase();
			const pick = (options: string[], current: string): string =>
				current.trim() || options.find((name) => text.includes(name.toLowerCase())) || '';
			sfeSurface = pick(surfaceOptions, sfeSurface);
			sfeFeature = pick(featureOptions, sfeFeature);
			sfeEntity = pick(entityOptions, sfeEntity);
		}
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
			const manualSfe =
				!sfeEnabled && (sfeSurface.trim() || sfeFeature.trim() || sfeEntity.trim())
					? {
							surface: sfeSurface.trim() || null,
							feature: sfeFeature.trim() || null,
							entity: sfeEntity.trim() || null
						}
					: undefined;
			const item = await api.createIntake({
				title: filedTitle,
				spec: specText,
				targetProject: targetProject || undefined,
				profile,
				deliveryLevel,
				blockedBy: blockedBy.length > 0 ? blockedBy : undefined,
				sfe: manualSfe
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
			<path d="M5 12h14" /><path d="M12 5v14" />
		</svg>
		New project
	</Button>
</header>

<RegisterProjectModal open={registerOpen} onregistered={onRegistered} onclose={() => (registerOpen = false)} />

{#if projectModal}
	<div class="ui-overlay" role="presentation" onclick={() => (projectModal = false)}></div>
	<div
		class="ui-dialog pick-first"
		role="dialog"
		aria-modal="true"
		aria-label="Pick a project first"
		tabindex="-1"
		onkeydown={(e) => {
			if (e.key === 'Escape') projectModal = false;
		}}
	>
		<h2 class="pick-first-title">Pick a project first</h2>
		<p class="pick-first-copy muted">
			New work runs in a registered folder — choose the project this item belongs to before you fill the form.
		</p>
		<ProjectPicker
			open={true}
			modal
			label="Pick a project first"
			onpick={pickFirstProject}
			onclose={() => (projectModal = false)}
		/>
		<div class="pick-first-more">
			<Button variant="outline" size="sm" type="button" onclick={registerFirst}>Register a new project…</Button>
		</div>
	</div>
{/if}

<Tabs
	class="backlog-tabs"
	label="Backlog tabs"
	controls="backlog-panel"
	value={tab}
	items={backlogTabs}
	onselect={(next) => go(next as BacklogTab)}
/>

{#snippet tipsCard()}
	<Card kicker="Tips" compact>
		<ul class="tips">
			<li>
				Not sure it is sharp enough? <b>Grill it first</b> — pi asks the questions whose answers change the work.
			</li>
			<li>Pick a registered project; its folder is where the cluster runs.</li>
			<li>Anything beyond <code>leave-local</code> pauses for your yes before it leaves the machine.</li>
		</ul>
	</Card>
{/snippet}

{#snippet nextCard()}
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
				<path d="M5 12h14" /><path d="m12 5 7 7-7 7" />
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
				<div>
					<b>Run</b><span>zeroshot executes it in the target folder; the receipt lands on the item.</span>
				</div>
			</li>
		</ol>
	</Card>
{/snippet}
<div id="backlog-panel" class="backlog-panel" role="tabpanel" aria-labelledby="tab-{tab}" tabindex="-1">
	{#if tab === 'backlog'}
		<section class="settings-section" aria-label="Open work">
			<span class="kicker">Open work</span>
			{#if data.open.length === 0}
				<p class="read-line muted">The backlog is clear — nothing filed. <b>New</b> files the first one.</p>
			{:else}
				<Table class="ui-table-compact" caption="Open work" columns={['Item', 'Project', 'Profile', 'Status', 'Filed']}>
					{#each data.open as item (item.publicId)}
						<tr>
							<td>
								<a href={resolve(`/work/${item.publicId}`)} title={item.title}>{item.title}</a>
							</td>
							<td class="muted" title={item.targetProject ?? ''}>
								{item.targetProject ? item.targetProject.split(/[\\/]/).pop() : '—'}
							</td>
							<td class="muted">{item.profile ?? 'default'}</td>
							<td><Badge variant="tag" tone={statusBadge(item.status).tone}>{statusLabel(item.status)}</Badge></td>
							<td class="ui-num muted">{timeAgo(item.createdAt)}</td>
						</tr>
					{/each}
				</Table>
			{/if}
		</section>
	{:else if tab === 'ideate'}
		<div class="intake-grid">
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
		</div>
	{:else}
		<div class="intake-grid">
			<Card as="form" class="ui-form" onsubmit={submit}>
				<div class="form-grid">
					<div class="form-col">
						<label class="ui-field">
							<span class="ui-field-label">Title</span>
							<Input
								bind:value={title}
								maxlength={200}
								placeholder="Optional — the agent can draft one from the goal"
							/>
							<span class="ui-help">
								Leave it empty and the goal names the item; the agent can suggest a better one later.
							</span>
						</label>
						<label class="ui-field">
							<span class="ui-field-label">Goal</span>
							<Input bind:value={goal} required maxlength={500} placeholder="What should be true when this is done?" />
						</label>
						<label class="ui-field">
							<span class="ui-field-label">Requirements</span>
							<Textarea
								bind:value={requirements}
								rows={4}
								autoGrow
								class="ui-textarea-mono"
								placeholder="One per line — what must be built or changed."
							/>
						</label>
						<label class="ui-field">
							<span class="ui-field-label">Criteria</span>
							<Textarea
								bind:value={criteria}
								rows={3}
								autoGrow
								class="ui-textarea-mono"
								placeholder="One per line — how you will know it is met."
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
						<div class="ui-field">
							<span class="ui-field-label">Profile</span>
							<div class="pill-row" role="group" aria-label="Work type">
								{#each ZEROSHOT_PROFILES as name (name)}
									<button
										class="run-chip pill-sm"
										type="button"
										class:is-active={profile === name}
										aria-pressed={profile === name}
										onclick={() => (profile = name)}
									>
										{name}
									</button>
								{/each}
							</div>
							<span class="ui-help">The zeroshot cluster config. <code>default</code> lets the classifier choose.</span>
						</div>
						<div class="ui-field">
							<span class="ui-field-label">Delivery</span>
							<div class="pill-row" role="group" aria-label="Delivery level">
								{#each DELIVERY_LEVELS as level (level)}
									<button
										class="run-chip pill-sm"
										type="button"
										class:is-active={deliveryLevel === level}
										aria-pressed={deliveryLevel === level}
										onclick={() => (deliveryLevel = level)}
									>
										{DELIVERY_LABEL[level]}
									</button>
								{/each}
							</div>
							<span class="ui-help">
								How finished work leaves the machine. Push waits for your approval after a passing run, then commits and
								pushes to the project's upstream.
							</span>
						</div>
						<div class="ui-field">
							<span class="ui-field-label">Target project</span>
							<div class="pick-anchor project-pick">
								<button
									class="run-chip project-chip"
									type="button"
									onclick={() => (pickerOpen = !pickerOpen)}
									aria-expanded={pickerOpen}
									aria-haspopup="dialog"
									title={targetProject || 'Choose a registered project'}
								>
									{targetProject
										? (projects.find((p) => p.path === targetProject)?.name ?? targetProject)
										: 'None — decide later'}
								</button>
								<button
									class="ui-tool-btn"
									type="button"
									onclick={() => (pickerOpen = !pickerOpen)}
									aria-label="Add or search a project"
									title="Add a project or search the registry"
								>
									<svg
										viewBox="0 0 24 24"
										fill="none"
										stroke="currentColor"
										stroke-width="1.75"
										stroke-linecap="round"
										aria-hidden="true"
									>
										<path d="M5 12h14" /><path d="M12 5v14" />
									</svg>
								</button>
								<ProjectPicker open={pickerOpen} onpick={pickProject} onclose={() => (pickerOpen = false)} />
							</div>
							<span class="ui-help">
								Optional — work only runs in registered folders. Search the ten most recent, or add a new folder.
							</span>
						</div>
						<div class="ui-field">
							<span class="ui-field-label">Composition (SFE)</span>
							{#if sfeEnabled}
								<div class="sfe-assign" aria-live="polite">
									{#if sfePreviewBusy}
										<span class="muted sfe-state">
											<Spinner variant="dots" label="Assigning" /> Assigning from the project map…
										</span>
									{:else if sfePreview}
										<div class="sfe-chips">
											<span class="sfe-chip"><span class="kicker">Surface</span>{sfePreview.surface?.name ?? '—'}</span>
											<span class="sfe-chip">
												<span class="kicker">Core feature</span>{sfePreview.feature?.name ?? '—'}
											</span>
											<span class="sfe-chip"><span class="kicker">Entity</span>{sfePreview.entity?.name ?? '—'}</span>
										</div>
									{:else}
										<span class="muted sfe-state">{sfePreviewNote}</span>
									{/if}
								</div>
								<span class="ui-help">
									{#if sfePreview?.reason}Auto-assigned by the SFE tool — {sfePreview.reason}.{:else}Assigned
										automatically by the SFE tool — no typing needed.{/if}
								</span>
							{:else}
								<div class="sfe-manual">
									<label class="ui-field">
										<span class="ui-field-label">Surface</span>
										<input
											class="ui-input"
											list="sfe-surface-options"
											bind:value={sfeSurface}
											placeholder="e.g. Inbox"
										/>
									</label>
									<label class="ui-field">
										<span class="ui-field-label">Core feature</span>
										<input
											class="ui-input"
											list="sfe-feature-options"
											bind:value={sfeFeature}
											placeholder="e.g. Intake"
										/>
									</label>
									<label class="ui-field">
										<span class="ui-field-label">Entity</span>
										<input
											class="ui-input"
											list="sfe-entity-options"
											bind:value={sfeEntity}
											placeholder="e.g. Work items"
										/>
									</label>
								</div>
								<datalist id="sfe-surface-options">
									{#each surfaceOptions as name (name)}<option value={name}></option>{/each}
								</datalist>
								<datalist id="sfe-feature-options">
									{#each featureOptions as name (name)}<option value={name}></option>{/each}
								</datalist>
								<datalist id="sfe-entity-options">
									{#each entityOptions as name (name)}<option value={name}></option>{/each}
								</datalist>
								<span class="ui-help">
									SFE tool is off — <b>Grill it first</b> asks which Surface, Core Feature and Entity this touches; answers
									land in the spec, or type them here.
								</span>
							{/if}
						</div>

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
		</div>
	{/if}
	<PageRail label="Tips and what happens next">
		{@render tipsCard()}
		{@render nextCard()}
	</PageRail>
</div>
