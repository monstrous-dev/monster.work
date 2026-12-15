---
okf_version: "0.2"
---

<!-- wiki-memory:start -->
# Memory — the live contract

Auto-generated digest of the most recent conventions, decisions, rules and
development patterns, plus architecture and global patterns — newest first.
The actual files live in the wiki subfolders; follow the links (clickable in /wiki).
Regenerated on every wiki write and on wiki_mark_synced. Generated 2026-12-15T10:09:16.008Z.

## Recent Decisions

- [Homepage becomes the work board; the Chief moves to /chief](decisions/homepage-becomes-the-work-board-the-chief-moves-to-chief.md) — **Decision (accepted, 2026-12-15).** The homepage `/` is now the **work board** — every ticket in any status except closed (dropped), groupe… (2026-12-15)
- [Composition standing: work-first framing of project composition](decisions/composition-standing-work-first-framing-of-project-compositi.md) — Direction for project composition overview: restart from the **work side** rather than the structure side. Every work item is filed against … (2026-12-15)
- [Oversight UI primary screen: portfolio-first with drill-down](decisions/oversight-ui-primary-screen-portfolio-first-with-drill-down.md) — For the oversight UI's primary screen, option A (portfolio-first with drill-down) is the recommended direction over a single global mega-map… (2026-12-15)
- [Chief's archetype stack ported onto work types (versioned graphs + process chat + pele diagrams)](decisions/chief-s-archetype-stack-ported-onto-work-types.md) — **Decision (accepted, 2026-12-06).** `/work-types` now carries chief's full archetype stack, ported from E:\plugins.monster\chief (src/lib/s… (2026-12-15)
- [Chief sessions + project registry (blank-start conductor, pi files as truth, register-before-work)](decisions/chief-sessions-and-project-registry.md) — **Decision (accepted, 2026-12-05).** Three connected changes to the conductor surface: (2026-12-15)
- [The Chief: the conductor's UI persona name](decisions/the-chief-conductor-persona-name.md) — **Decision (2026-12-08/09, chat-restyle round).** The managed-mode conductor is named **the Chief** in the UI — chat role pill `chief` (with… (2026-12-15)
- [Archetype controls become 'Work types' feature](decisions/archetype-controls-become-work-types-feature.md) — Ported chief's archetype controls into monster.work as **work types** (user explicitly rejected the 'archetype' name): `/work-types` overvie… (2026-12-14)
- [Direct | managed work-session modes with managed as default](decisions/direct-managed-work-session-modes.md) — The main project chat becomes the workbench with a mode switch. **Managed** (default) is the existing conductor plus the workbench tools (ru… (2026-12-14)
- [Direct | managed work sessions: the main chat becomes a two-brain workbench](decisions/direct-managed-work-sessions.md) — **Decision (accepted, 2026-12-08).** One canvas, two brains, a switch — managed boots every time; direct is armed per project and restricted… (2026-12-14)
- [Compile window picker into a standalone .exe](decisions/compile-window-picker-into-a-standalone-exe.md) — Rather than invoking a PowerShell script with `Add-Type` on every click (10s window), compile the picker once into a small (~7 KB) native .e… (2026-12-11)
- [In-process pi embed (Jantje pattern) for backend intelligence](decisions/in-process-pi-embed-jantje-pattern.md) — ADR-0020 — Per user directive, the backend embeds pi in-process rather than as an external service, following the Jantje pattern from E:\.de… (2026-12-11)
- [UI offers only engine-wired delivery levels (pr/ship stay stubbed out of the picker)](decisions/ui-offers-only-wired-delivery-levels.md) — **Decision (UX honesty pass, 2026-12-04 — accepted).** The delivery picker and gate copy may never promise what the engine cannot do. `deliv… (2026-12-11)
- [Adopt Midday design language, ported to Svelte (patterns only)](decisions/adopt-midday-design-language-ported-to-svelte.md) — Full visual replacement of the warm ivory/clay editorial palette with Midday's monochrome zinc language: primary `#18181b`, muted/border `#e… (2026-12-11)
- [Folder picker uses IFileDialog/FOS_PICKFOLDERS, not legacy tree dialog](decisions/folder-picker-ifiledialog-fos-pickfolders.md) — "Projects → New project → Browse… uses the modern Windows Explorer-style picker: IFileOpenDialog (the IFileDialog family) with FOS_PICKFOLDE… (2026-12-11)
- [Share pi's native session store between monster.work and terminal clients](decisions/share-pi-s-native-session-store-between-monster.md) — Decision to stop parking direct sessions in `~/.monster.work/direct-sessions` and instead write them via `SessionManager.create(projectPath)… (2026-12-11)

## Active Rules

- [Orient pages, don't list: cap groups and hand off the tail](rules/orient-pages-don-t-list-cap-groups-and-hand-off-the-tail.md) — Any dashboard/overview view should cap each group (here 6 cards) and link the long tail to its detail page ("98 more on the Inbox") instead … (2026-12-15)
- [Node standing precedence: active > to do > delivered > untouched](rules/node-standing-precedence-active-to-do-delivered-untouched.md) — When collapsing the work attached to a composition node into a single standing state, use the precedence **active > to do > delivered > unto… (2026-12-15)
- [Chief-authored graph, human-confirmed deltas](rules/chief-authored-graph-human-confirmed-deltas.md) — Keep the composition current via the Chief proposing deltas at moments it is already active (registration, grill, post-run), with the user c… (2026-12-15)
- [One shared Tabs recipe drives every surface](rules/one-shared-tabs-recipe-drives-every-surface.md) — The shared `Tabs` recipe is the bits-ui/shadcn **segmented** pattern (2026-12-10): one muted container owns the background, the active tab l… (2026-12-11)
- [Run clean end-to-end tests when DOM state looks polluted](rules/run-clean-end-to-end-tests-when-dom-state-looks.md) — When a live browser test shows inexplicable UI state (e.g., a grep for the app source hits unrelated code like pi's TUI), don't debug the po… (2026-12-10)
- [Restart the local server before live browser verification](rules/restart-the-local-server-before-live-browser.md) — Applies to any release with server-side changes: when testing in the browser, first confirm the local server on 47190 is running the new bui… (2026-12-10)
- [File pills use mono font and lucide icons, not emoji](rules/file-pills-use-mono-font-and-lucide-icons.md) — In PreviewStrip file pills, filenames render with `var(--font-mono)` (a filename reads as code) and icons come from the inline lucide conven… (2026-12-10)
- [One-writer rule for shared session JSONL files](rules/one-writer-rule-for-shared-session-jsonl-files.md) — Session files are append-only JSONL trees; a terminal and an in-process app session appending to the same file concurrently will branch/garb… (2026-12-10)
- [Chips are filters, tabs are navigation](rules/chips-are-filters-tabs-are-navigation.md) — When restyling tab bars, keep `.run-chip` status pills (e.g. runs ledger `all / running / …`) in their pill shape — a status filter is a chi… (2026-12-10)
- [Never rebuild under a live adapter-node server — stop, build, start](rules/never-rebuild-under-live-adapter-node-server.md) — SvelteKit hashes every chunk with a per-build seed; the server lazy-imports route chunks from build/ and Node's ESM loader caches failed res… (2026-12-10)
- [Avoid time-sensitive claims in skills](rules/avoid-time-sensitive-claims-in-skills.md) — When writing skills, reference *files/contracts* to check for (e.g. `updates.ts`, `/api/update/*`) instead of stating current status ("the u… (2026-12-10)
- [One update toast per version, dismiss remembered](rules/one-update-toast-per-version-dismiss-remembered.md) — Adopted from data.monster's pattern: a 'What's new' toast is shown once per version; once dismissed it stays quiet until a newer commit ship… (2026-12-10)
- [This frontend has no icon or ui-barrel imports](rules/this-frontend-has-no-icon-or-ui-barrel-imports.md) — When adding components to monster.work, do not import `lucide` icons or a `$lib/ui` barrel — neither exists. Icons are **inline SVG** writte… (2026-12-10)
- [Default picker folder resolution order](rules/default-picker-folder-resolution-order.md) — `defaultPickerDir()` resolves the initial folder as: `$MONSTER_WORKSPACE_ROOT` if set → `E:\data.monster` if that folder exists → user home … (2026-12-10)
- [Give progress feedback for any blocking native dialog launch](rules/progress-feedback-for-blocking-dialogs.md) — Whenever a UI action hands off to a blocking OS-native dialog (folder picker, file picker, print), immediately switch the trigger to a busy … (2026-12-10)
- [Before optimizing wall-clock time, verify how much of it is dead waiting](rules/measure-wall-clock-before-optimizing.md) — Runs that "take an hour" may have finished their work in minutes. Always compare the run's wall clock against the cluster ledger's first/las… (2026-12-10)
- [Gate every new run-spawn path on the shared run-limits predicate](rules/gate-every-run-spawn-path-on-run-limits.md) — When adding anything that can start a run (route, cron, queue worker, script), call the shared `run-limits` check rather than inventing loca… (2026-12-10)
- [Tag a restore point before risky restyle rounds](rules/tag-a-restore-point-before-risky-restyle-rounds.md) — For risky UI/CSS rounds: commit pending dirty work, push a tag like `restore/<round-name>` to GitHub, then branch (e.g. `chat-readability`) … (2026-12-09)
- [Smoke-test chat rendering with a real conversation, not the fake seam](rules/smoke-test-chat-rendering-real-conversation.md) — Visual verification of conductor/chat UI can't use `MONSTER_FAKE_CHAT` (it seeds work-type process chat, not the home conductor) and the hom… (2026-12-09)
- [Never write CSS via heredoc — use the edit tool](rules/never-write-css-via-heredoc-use-the-edit-tool.md) — In this project, heredoc-based shell writes of CSS blocks silently vanish or fail on nesting (large bodies never land, nested probes trip). … (2026-12-09)
- [Dashboard rail rows must mirror .home-top geometry](rules/dashboard-rail-rows-must-mirror-home-top-geometry.md) — In the dashboard, secondary rows (close/open toggle buttons, board card) must always align with the primary row they sit beside (Managed/Dir… (2026-12-08)
- [All icons must use official Lucide data](rules/all-icons-must-use-official-lucide-data.md) — As of the 2025 icon sweep (commit 22146fc), every icon in monster.work is exact official Lucide path data — inline SVGs were replaced agains… (2026-12-08)
- [Gauntlet fidelity bar: ≥90% per surface, no zero-score law](rules/gauntlet-fidelity-bar-90-no-zero-score-law.md) — When running the Gestalt gauntlet on GUI redesigns, the completion criterion is every captured surface at or above 90% fidelity and no singl… (2026-12-08)
- [Design-consistency rule: reuse patterns across pages, not per-page styles](rules/design-consistency-reuse-patterns-across-pages.md) — Repeated user directive: the same patterns, components, spacing rhythm (24px header rhythm), tabs, and elements must appear on every page an… (2026-12-08)
- [Honesty rules for steering and process kills](rules/honesty-rules-for-steering-and-process-kills.md) — Steering during a live managed run must always say "applies at the next run" — never "sent to the running agents". Only pids recorded in the… (2026-12-08)

## Preferences & Conventions

- [Persistent-context multipanel UX](preferences/persistent-context-multipanel-ux.md) — User wants drill-down UIs that never lose the whole: persistent left sidebar of project cards (stats/status/activity) feeding filters, a per… (2026-12-15)
- [User wants the exact native OS folder dialog, matching data.monster](preferences/user-wants-exact-native-os-folder-dialog.md) — The user strongly rejects look-alike or custom pickers (an in-app browser, a PowerShell dialog with custom text). They want exactly the same… (2026-12-10)
- [LLM referred to as "Chief"](preferences/llm-referred-to-as-chief.md) — All user-facing chat naming for the LLM should read "Chief" — role pills, busy states, aria labels, footers. Role pill for the user is "YOU"… (2026-12-08)
- [Specs for handoff must be explicit enough for a weaker model](preferences/specs-for-handoff-explicit-enough.md) — The user sometimes asks for a spec only, with no code changes, written so a less capable LLM can carry it out. Such a spec should include: (2026-12-08)
- [No local frontend; web UI served via app.monster.work](preferences/no-local-frontend-web-ui-served-via-app-monster.md) — User explicitly does not want any frontend running on the local machine. When the app isn't running locally, app.monster.work should offer a… (2026-12-08)
- [Annotation house style: monsterlook + bright 4-color palette](preferences/annotation-house-style-monsterlook-bright-4-color.md) — For any annotated screenshots produced via the annotate plugin / AInotate (skill `annotate`, `/annotate` command): (2026-12-06)
- [Call them work types, not archetypes](preferences/call-them-work-types-not-archetypes.md) — User explicitly renamed the chief-inspired feature: never call the per-type controls 'archetypes' — the term is 'work types' (`/work-types`)… (2026-12-05)
- [All testing uses the e2e-testing-patterns skill (Playwright)](preferences/all-testing-uses-the-e2e-testing-patterns-skill.md) — All monster.work testing follows the **e2e-testing-patterns skill** (`E:\skills.te9.dev\e2e-testing-patterns\SKILL.md`, with `references/det… (2026-12-04)
- [Rename site CTA to "Launch the app" pointing at app.monster.work](preferences/rename-site-cta-to-launch-the-app.md) — The user wants the monster.work launch CTA relabeled to **"Launch the app"** and to open `https://app.monster.work`. Also remove the "contin… (2026-12-04)
- [Gauntlet acceptance: ≥9/10 with light mode default](preferences/gauntlet-acceptance-9-10-with-light-mode-default.md) — User sets gauntlet-loop completion bars explicitly (this redesign: done only at ≥9/10 against Midday reference screenshots). App must includ… (2026-12-04)
- [Stack preferences live at E:\stack-preferences-smb.md](preferences/stack-preferences-live-at-e-stack-preferences-smb.md) — The user maintains canonical stack preferences in `E:\stack-preferences-smb.md`, to be applied "where applicable" to any rebuild. Key deltas… (2026-12-03)

## Recent Learnings — development patterns

- [`.page a` underline out-specifies component classes](learnings/page-a-underline-out-specifies-component-classes.md) — Global `app.css` styles like `.page a { text-decoration: underline }` beat flat component classes like `.work-card`; card titles rendered wi… (2026-12-15)
- [Homepage/Inbox share one enrichment pass](learnings/homepage-inbox-share-one-enrichment-pass.md) — The Work board and the Inbox use the same enrichment pass, so their statuses can never disagree; the board polls live every 3 seconds. Board… (2026-12-15)
- [MonsterApp.fileItem must target ?tab=new](learnings/monsterapp-fileitem-must-target-tab-new.md) — `/inbox/new` now defaults to the Backlog tab; the intake filing form lives at `?tab=new`. The `MonsterApp.fileItem` e2e page object also had… (2026-12-15)
- [E2E server serves built output, not dev source](learnings/e2e-server-serves-built-output-not-dev-source.md) — The e2e server serves the built app output — CSS/DOM changes (e.g. new board caps, card link styles) only appear after rebuilding, even thou… (2026-12-15)
- [Serialized queue makes 'next' well-defined](learnings/serialized-queue-makes-next-well-defined.md) — monster.work's run queue is strictly serialized (default one run at a time), so "what is next" always has a single concrete answer: the head… (2026-12-15)
- [Run status lies about shipped work — attribute growth from composition deltas](learnings/run-status-lies-about-shipped-work-attribute-growth-from-com.md) — In the monster.work ledger, work items W45–W49 all have runs ending `failed`, yet their capabilities shipped in v0.3.0. Any graph that deriv… (2026-12-15)
- [Composition is a flat typed graph](learnings/composition-is-a-flat-typed-graph.md) — The composition (map of surfaces/features/entities) was decided to be modeled as a typed graph rather than a tree. Recorded in `docs/adr/000… (2026-12-15)
- [monster.work work-tracking project: no CONTEXT.md yet, design grilling started](learnings/monster-work-work-tracking-project-no-context-md-yet-design-.md) — The user's problem: no unified oversight of projects, their entities/surfaces/core features, and pending work. The grill-docs session propos… (2026-12-15)
- [resource frontmatter anchoring for fidelity](learnings/resource-frontmatter-anchoring-for-fidelity.md) — How to fill `resource:` during fidelity passes (docs/wiki/ concepts missing source frontmatter): (2026-12-15)
- [ADR numbering for chief/new-project chain](learnings/adr-numbering-for-chief-new-project-chain.md) — FINAL mapping for the monster.work chain: ADR-0019 zeroshot core, ADR-0020 in-process pi embed, ADR-0021 zeroshot-native thin manager + name… (2026-12-15)
- [Annotate plugin spec requires measured pixel rects and read-back verification](learnings/annotate-plugin-spec-requires-measured-pixel-rects.md) — The `annotate` skill (AInotate CLI 0.1.9, monsterlook style) hard-caps at 6 marks per image; above that the mark plan must be played back fo… (2026-12-15)
- [Bubbling long markdown is an anti-pattern](learnings/bubbling-long-markdown-is-an-anti-pattern.md) — Research teardowns (ChatGPT/Claude/Gemini/Perplexity) confirm Chief replies should stay full-width unboxed prose; long markdown in boxed tur… (2026-12-15)
- [Unregister flags the row — nothing is ever deleted](learnings/unregister-unlinks-does-not-delete-data.md) — Unregistering sets projects.unregisteredAt (schema v11) instead of deleting the row: v8 foreign keys made hard DELETE throw for any project … (2026-12-14)
- [Boot-time schema migrations move direct sessions into pi's native store](learnings/boot-time-schema-migrations-move-direct-sessions.md) — Two boot mechanisms, not one: schema migrations (SCHEMA_VERSION, pure DDL — v10 added work_items.handoffSessionFile) and a one-time session … (2026-12-14)
- [Intake resolves targetProject by name or path](learnings/intake-resolves-target-by-name-or-path.md) — findRegisteredProject (projects.ts) matches an intake target against the registry by separator-normalized NOCASE path first, then by exact N… (2026-12-14)
- [Lite list rows flow inline, no pinned columns](learnings/lite-list-rows-flow-inline-no-pinned-columns.md) — The lite list rows (transcript bullet items with a mono marker, e.g. file lists and step lists) are a **flowing line**, not a grid: `[28px m… (2026-12-11)
- [640px max-width belongs to register form, not chat](learnings/640px-max-width-belongs-to-register-form-not-chat.md) — A `max-width: 640px` rule in the CSS belongs to `.register` (the project register form, from the 2026-12-06 grouping audit), not the chat tr… (2026-12-11)
- [AgentSession hides its session manager](learnings/agentsession-hides-its-session-manager.md) — `AgentSession` does not expose its session manager, so code that needs to record files must obtain it from the factory at creation time and … (2026-12-11)
- [app.css byte corruption recurs — recover from a pre-7a937a2 commit](learnings/app-css-byte-corruption-git-recovery.md) — `app/src/app.css` is vulnerable to silent byte-level corruption (periods/semicolons morphing into random letters, comment openers lost). It … (2026-12-11)
- [app.css corruption silently disables Geist](learnings/app-css-corruption-silently-disables-geist.md) — The known recurring byte-corruption in `app.css` (header + first @font-face) had a hidden consequence: the broken @font-face meant Geist nev… (2026-12-11)

## Architecture

- [File tree](architecture/file-tree.md) — Complete project file listing with per-file descriptions. (2026-12-04)

## Global Patterns

- [Week → composition work feed](pages/concepts/week-composition-work-feed.md) — Proposed design: a single flowchart with two linked panels. The **left panel** is a week's work at user-story granularity — dated stories (M… (2026-12-15)
- [Work-to-project growth graph (pele.run model, proposed)](pages/concepts/work-to-project-growth-graph-pele-run-model-proposed.md) — Brainstormed model for mapping how a project grew from work. Node kinds: Project (boundary), Surface (stadium, user-facing area), Core Featu… (2026-12-15)
- [session-store.ts — shared session reader](pages/concepts/session-store-ts-shared-session-reader.md) — Planned small module wrapping `SessionManager.list(projectPath)` returning `SessionInfo[]` (id, name, timestamps, messageCount, firstMessage… (2026-12-10)
- [Gestalt Gauntlet Loop](pages/concepts/gestalt-gauntlet-loop.md) — A scoring loop where N surfaces (16 in the first run: home both modes, inbox, 3 backlog tabs, work item, projects, 7 settings tabs, runs) ge… (2026-12-08)
- [Grill this idea flow](pages/concepts/grill-this-idea-flow.md) — On the Ideate tab, a rough idea can be 'grilled' — pi asks the questions whose answers change the work. Short answers plus the idea are move… (2026-12-08)
- [Agent ecosystem map: skills vs plugins vs sub-agents](pages/concepts/agent-ecosystem-map.md) — Four layers: **agentskills.io** is the open spec for a *skill* (folder with `SKILL.md` + YAML frontmatter, progressive disclosure). **agent-… (2026-12-06)
- [Global spacing system via .page flex rhythm](pages/concepts/global-spacing-system-via-page-flex-rhythm.md) — `.page` is now a single flex container with `gap: 24px` from `--sp-6`; per-page margins that fought the rhythm were removed. Existing pages … (2026-12-05)
- [Registry as read-scope (disconnect hides, never deletes)](pages/concepts/registry-read-scope-hides-never-deletes.md) — The project registry is the read-scope for ALL mailbox data: every read path (inbox tabs, counts, feed, rail board, Chief's tools, project s… (2026-12-05)
- [The dev's five jobs-to-be-done (J1–J5)](pages/concepts/the-dev-s-five-jobs-to-be-done-j1-j5.md) — The conductor app's UX bar is defined as five concrete dev jobs derived from the codebase's own surface (five surfaces, light + dark, plus t… (2026-12-04)

<!-- wiki-memory:end -->
