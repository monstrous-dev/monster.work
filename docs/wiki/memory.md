---
okf_version: "0.2"
---

<!-- wiki-memory:start -->
# Memory — the live contract

Auto-generated digest of the most recent conventions, decisions, rules and
development patterns, plus architecture and global patterns — newest first.
The actual files live in the wiki subfolders; follow the links (clickable in /wiki).
Regenerated on every wiki write and on wiki_mark_synced. Generated 2026-12-10T10:20:02.420Z.

## Recent Decisions

- [Folder picker uses a native compiled FolderPicker.exe, with PowerShell only as a last resort](decisions/folder-picker-uses-a-native-compiled-folderpicker-exe-with-p.md) — The New-project **Browse…** button calls `/api/projects/pick`. That endpoint launches a small native program built from `app/native/FolderPi… (2026-12-10)
- [Update UX is split: toast for the hosted SPA, opt-in update flow for the local server](decisions/update-ux-is-split-toast-for-the-hosted-spa-opt-in-update-fl.md) — Asked whether to "just ship the updates and show a toast", the assistant recommended treating the two deployment targets as different proble… (2026-12-10)
- [In-app folder browser over OS dialog](decisions/in-app-folder-browser-over-os-dialog.md) — Folder selection in monster.work is done by an **in-app HTML folder browser**, not a native/OS directory dialog. The pattern was ported from… (2026-12-10)
- [Compile window picker into a standalone .exe](decisions/compile-window-picker-into-a-standalone-exe.md) — Rather than invoking a PowerShell script with `Add-Type` on every click (10s window), compile the picker once into a small (~7 KB) native .e… (2026-12-10)
- [Folder picker uses IFileDialog/FOS_PICKFOLDERS, not legacy tree dialog](decisions/folder-picker-uses-ifiledialog-fos-pickfolders-not-legacy-tr.md) — Projects → New project → Browse… uses the modern Windows Explorer-style picker: `IFileDialog` with `FOS_PICKFOLDERS` (address bar, nav pane,… (2026-12-10)
- [Idle watchdog in the processor tick settles silent runs from their own evidence](decisions/idle-watchdog-in-the-processor-tick-settles-silent-runs-from.md) — Added an idle watchdog (commit `b1209db`) rather than relying on process exit alone: it tracks last activity per run from stdout chunks, and… (2026-12-10)
- [Run observability: per-run tokens, log tail, receipt artifact](decisions/run-observability-per-run-tokens-logs-artifact.md) — The DX-bar observability round: three read-only modules (run-telemetry, run-logs, run-artifact) serve a run's real token/cost spend, its wor… (2026-12-10)
- [Adopt Midday design language, ported to Svelte (patterns only)](decisions/adopt-midday-design-language-ported-to-svelte.md) — Full visual replacement of the warm ivory/clay editorial palette with Midday's monochrome zinc language: primary `#18181b`, muted/border `#e… (2026-12-10)
- [Archetype profiles ship as standalone zeroshot cluster configs](decisions/archetype-profiles-standalone-zeroshot-configs.md) — app/src/lib/server/profiles/{bugfix,feature,chore}.json are copies of zeroshot 7.0.1's base templates (single-worker / worker-validator / de… (2026-12-10)
- [Gauntlet bar: named comparable harness, blind critic judgment](decisions/gauntlet-bar-blind-critic-judgment.md) — The 9/10 DX gauntlet exit criterion is not round counts: an equivalent feature is driven through a top-tier harness (Claude Code / Codex CLI… (2026-12-09)
- [monster.work moves to port 47190 and serves no local UI](decisions/monster-work-port-47190-no-local-ui.md) — monster.work's local server moves from 5190 to **47190**. That port is unassigned, sits below the Windows ephemeral range (49152 and up), an… (2026-12-08)
- [The Chief: the conductor's UI persona name](decisions/the-chief-conductor-persona-name.md) — **Decision (2026-12-08/09, chat-restyle round).** The managed-mode conductor is named **the Chief** in the UI — chat role pill `chief` (with… (2026-12-08)
- [Direct | managed work sessions: the main chat becomes a two-brain workbench](decisions/direct-managed-work-sessions.md) — **Decision (accepted, 2026-12-08).** One canvas, two brains, a switch — managed boots every time; direct is armed per project and restricted… (2026-12-08)
- [Pairing gate replaces window.prompt — the hosted SPA renders no ledger until its server accepts it](decisions/pairing-gate-replaces-window-prompt.md) — **Decision (gauntlet r4, J5 — accepted).** The hosted SPA (adapter-static) no longer prompts for the pairing token with `window.prompt` insi… (2026-12-08)
- [Dev servers run until explicitly stopped](decisions/dev-servers-run-until-explicitly-stopped.md) — User decision: a dev server started from the preview chip persists across tab close, mode switch, and app-server restart (pid recorded in DB… (2026-12-08)

## Active Rules

- [One update toast per version, dismiss remembered](rules/one-update-toast-per-version-dismiss-remembered.md) — Adopted from data.monster's pattern: a 'What's new' toast is shown once per version; once dismissed it stays quiet until a newer commit ship… (2026-12-10)
- [This frontend has no icon or ui-barrel imports](rules/this-frontend-has-no-icon-or-ui-barrel-imports.md) — When adding components to monster.work, do not import `lucide` icons or a `$lib/ui` barrel — neither exists. Icons are **inline SVG** writte… (2026-12-10)
- [Never rebuild under a running node server — restart after the build](rules/never-rebuild-under-a-running-node-server-restart-after-the-.md) — The rule (2026-12-10)
- [Default picker folder resolution order](rules/default-picker-folder-resolution-order.md) — `defaultPickerDir()` resolves the initial folder as: `$MONSTER_WORKSPACE_ROOT` if set → `E:\data.monster` if that folder exists → user home … (2026-12-10)
- [Give progress feedback for any blocking native dialog launch](rules/give-progress-feedback-for-any-blocking-native-dialog-launch.md) — Whenever a UI action hands off to a blocking OS-native dialog (folder picker, file picker, print), immediately switch the trigger to a busy … (2026-12-10)
- [Before optimizing wall-clock time, verify how much of it is dead waiting](rules/before-optimizing-wall-clock-time-verify-how-much-of-it-is-d.md) — Runs that "take an hour" may have finished their work in minutes. Always compare the run's wall clock against the cluster ledger's first/las… (2026-12-10)
- [Gate every new run-spawn path on the shared run-limits predicate](rules/gate-every-run-spawn-path-on-run-limits.md) — When adding anything that can start a run (route, cron, queue worker, script), call the shared `run-limits` check rather than inventing loca… (2026-12-10)
- [Tag a restore point before risky restyle rounds](rules/tag-a-restore-point-before-risky-restyle-rounds.md) — For risky UI/CSS rounds: commit pending dirty work, push a tag like `restore/<round-name>` to GitHub, then branch (e.g. `chat-readability`) … (2026-12-09)
- [Smoke-test chat rendering with a real conversation, not the fake seam](rules/smoke-test-chat-rendering-real-conversation.md) — Visual verification of conductor/chat UI can't use `MONSTER_FAKE_CHAT` (it seeds work-type process chat, not the home conductor) and the hom… (2026-12-09)
- [Never write CSS via heredoc — use the edit tool](rules/never-write-css-via-heredoc-use-the-edit-tool.md) — In this project, heredoc-based shell writes of CSS blocks silently vanish or fail on nesting (large bodies never land, nested probes trip). … (2026-12-09)
- [Dashboard rail rows must mirror .home-top geometry](rules/dashboard-rail-rows-must-mirror-home-top-geometry.md) — In the dashboard, secondary rows (close/open toggle buttons, board card) must always align with the primary row they sit beside (Managed/Dir… (2026-12-08)
- [All icons must use official Lucide data](rules/all-icons-must-use-official-lucide-data.md) — As of the 2025 icon sweep (commit 22146fc), every icon in monster.work is exact official Lucide path data — inline SVGs were replaced agains… (2026-12-08)
- [Gauntlet fidelity bar: ≥90% per surface, no zero-score law](rules/gauntlet-fidelity-bar-90-no-zero-score-law.md) — When running the Gestalt gauntlet on GUI redesigns, the completion criterion is every captured surface at or above 90% fidelity and no singl… (2026-12-08)
- [Design-consistency rule: reuse patterns across pages, not per-page styles](rules/design-consistency-reuse-patterns-across-pages.md) — Repeated user directive: the same patterns, components, spacing rhythm (24px header rhythm), tabs, and elements must appear on every page an… (2026-12-08)
- [One shared Tabs recipe drives every surface](rules/one-shared-tabs-recipe-drives-every-surface.md) — The shared `Tabs` recipe is unified to the runs-ledger chip style (32px bordered pills, ink-active). Inbox tabs, Settings tabs, and Runs chi… (2026-12-08)
- [Honesty rules for steering and process kills](rules/honesty-rules-for-steering-and-process-kills.md) — Steering during a live managed run must always say "applies at the next run" — never "sent to the running agents". Only pids recorded in the… (2026-12-08)
- [App layout rules: shared page grid, content-sized intake, regrouped Rail](rules/app-layout-rules-shared-page-grid-content-sized.md) — All pages must sit on the shared page grid — the settings island was found centered ~310px off it and was re-anchored. The intake Spec texta… (2026-12-06)
- [Kill only the exact PID during e2e restarts](rules/kill-only-the-exact-pid-during-e2e-restarts.md) — When restarting the dev/e2e server, kill only this run's exact PID (house rule) rather than pkill by name — avoids nuking unrelated processe… (2026-12-06)
- [Never annotate an already-annotated image](rules/never-annotate-an-already-annotated-image.md) — When a user pastes a rendered PNG that already bears marks, treat it as a *reference* for style fixes and re-render from clean sources. Runn… (2026-12-06)
- [Set badge:tr on annotate step marks](rules/set-badge-tr-on-annotate-step-marks.md) — For all /annotate specs, set `"badge": "tr"` on every step mark — user wants numbered dots at section top-right with automatic fallback. Doc… (2026-12-06)
- [Annotate page sections in splits of ≤6 marks per image](rules/annotate-page-sections-in-splits-of-6-marks.md) — AInotate recommends max 6 marks per image. When annotating many sections of one page (e.g. 8 sections), split into two specs/images with con… (2026-12-06)
- [Field rhythm must come from gap containers, not per-element margins](rules/field-rhythm-from-gap-containers.md) — Stacked `.ui-field` labels can sit flush against the input above and buttons can crowd siblings. Spacing between stacked fields must come fr… (2026-12-06)
- [Skill vs sub-agent vs plugin decision rule](rules/skill-vs-sub-agent-vs-plugin-decision-rule.md) — When deciding where pi-extension knowledge belongs: **skill** (`~/.pi/agent/skills/` or `~/.agents/skills/`) when the main agent should *kno… (2026-12-06)
- [Verify PID before killing/restarting servers](rules/verify-pid-before-killing-restarting-servers.md) — When restarting a dev server, first verify the PID of the process actually holding the port — an unverified kill can miss a stale instance f… (2026-12-05)
- [CTA links are plain hrefs, not monster:// handlers](rules/cta-links-are-plain-hrefs-not-monster-handlers.md) — The 'Launch the app' button is a plain link to app.monster.work (carrying the pairing handoff). Do not reintroduce a monster:// custom-proto… (2026-12-05)

## Preferences & Conventions

- [User wants the exact native OS folder dialog, matching data.monster](preferences/user-wants-the-exact-native-os-folder-dialog-matching-data-m.md) — The user strongly rejects look-alike or custom pickers (an in-app browser, a PowerShell dialog with custom text). They want exactly the same… (2026-12-10)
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

- [Hosted SPA vs local server need different update feedback](learnings/hosted-spa-vs-local-server-need-different-update-feedback.md) — On app.monster.work the update has already applied by page load, so the honest signal is 'running old code — reload' plus a GitHub compare l… (2026-12-10)
- [Changelog can come from git log, no release feed needed](learnings/changelog-can-come-from-git-log-no-release-feed-needed.md) — The checkout itself serves as the release history: `git log --oneline <running>..origin/main` gives the commits in a pending update, so no m… (2026-12-10)
- [Foreground activation needs the input attach held while the dialog is created](learnings/foreground-activation-needs-the-input-attach-held-while-the-.md) — To bring the native dialog in front of the browser, the input attach to the foreground thread must stay in place while the dialog window is … (2026-12-10)
- [Killing FolderPicker looked like a crash and triggered a ghost PowerShell dialog](learnings/killing-folderpicker-looked-like-a-crash-and-triggered-a-gho.md) — The server used to fall back to the PowerShell picker whenever the native picker exited abnormally. During testing, force-stopping the Folde… (2026-12-10)
- [Native-dialog picker cost ~10s, in-app listing ~150ms](learnings/native-dialog-picker-cost-10s-in-app-listing-150ms.md) — Measured on Windows: PowerShell cold start 4.0 s, PowerShell + `Add-Type` compile 4.3 s, and the old picker additionally compiled COM intero… (2026-12-10)
- [Git Bash mangles /flags — use -flavor form](learnings/git-bash-mangles-flags-use-flavor-form.md) — When invoking Windows tooling from Git Bash, forward-slash flags like `/flag` get path-mangled; use the `-flag` form instead (encountered wh… (2026-12-10)
- [Window picker delay caused by PowerShell cold start + Add-Type](learnings/window-picker-delay-caused-by-powershell-cold-start-add-type.md) — The ~10s delay before the window picker appeared was caused by spawning PowerShell per click: PowerShell cold start alone measured ~4.0s, ~4… (2026-12-10)
- [Vision reads depend on the same provider as chat, so a provider stall blinds screenshots](learnings/vision-reads-depend-on-the-same-provider-as-chat-so-a-provid.md) — The vision agent routes go through the same provider as normal chat (`zai/glm-5.3-flash`). When that provider stalls, image routes return no… (2026-12-10)
- [Windows cancels a second modal folder dialog instantly — looks like a dead button](learnings/windows-cancels-a-second-modal-folder-dialog-instantly-looks.md) — When an `IFileDialog` modal is already open, a second modal pick is cancelled **instantly** by Windows. The call returns `null`/cancelled im… (2026-12-10)
- [Windows FolderBrowserDialog opens invisible without a topmost owner](learnings/windows-folderbrowserdialog-opens-invisible-without-a-topmos.md) — The native folder picker was not failing to launch — the PowerShell process sat blocked inside `ShowDialog` for the full timeout because the… (2026-12-10)
- [Each run's real timeline lives in its zeroshot cluster DB](learnings/each-run-s-real-timeline-lives-in-its-zeroshot-cluster-db.md) — Per-run ground truth (worker start, `TASK_COMPLETED`, `VALIDATION_RESULT`, validation verdicts) is in `~/.zeroshot/<cluster-id>.db` — e.g. `… (2026-12-10)
- [monster.work only settles a run when the CLI process exits](learnings/monster-work-only-settles-a-run-when-the-cli-process-exits.md) — A run's status is not derived from the cluster's own ledger — the processor waits for the child CLI process to exit and for a result file to… (2026-12-10)
- [monster.work intake auto-runs a zeroshot cluster on the filing session's own tree](learnings/monster-work-intake-auto-runs-a-zeroshot-cluster.md) — Filing a work item at `POST http://127.0.0.1:47190/api/intake` (the chief-first gate) is not just tracking: monster.work's background proces… (2026-12-10)
- [Settle contract quirk marks successful runs as failed](learnings/settle-contract-marks-success-runs-failed.md) — The harness requires a closing `VALIDATION_RESULT` block to settle a run. Workers that complete the work (29 tests green, tsc clean) but omi… (2026-12-10)
- [Restarting the prod server kills live runs — and labels them honestly](learnings/restart-kills-live-runs-labeled-honestly.md) — Runs 33/34 died from a deploy restart and recorded an 'interrupted by a restart' failure instead of vanishing silently — honest failure repo… (2026-12-10)
- [Manual /run route bypassed the processor's slot check](learnings/manual-run-route-bypassed-slot-check.md) — The background processor enforced a single-slot rule, but `POST /api/items/:id/run` spawned runs directly and ignored it — that hole is how … (2026-12-10)
- [app.css byte corruption recurs — recover from a pre-7a937a2 commit](learnings/app-css-byte-corruption-git-recovery.md) — `app/src/app.css` is vulnerable to silent byte-level corruption (periods/semicolons morphing into random letters, comment openers lost). It … (2026-12-10)
- [app.css corruption silently disables Geist](learnings/app-css-corruption-silently-disables-geist.md) — The known recurring byte-corruption in `app.css` (header + first @font-face) had a hidden consequence: the broken @font-face meant Geist nev… (2026-12-10)
- [Intake resolves targetProject by name or path](learnings/intake-resolves-target-by-name-or-path.md) — findRegisteredProject (projects.ts) matches an intake target against the registry by separator-normalized NOCASE path first, then by exact N… (2026-12-10)
- [monster.work API gotchas from dogfooding](learnings/monster-work-api-gotchas-from-dogfooding.md) — Two dogfood API gotchas (targetProject needed the path; resume_run split multi-word prompts) are FIXED 2026-12-10; the Chief's run_logs tool… (2026-12-10)

## Architecture

- [File tree](architecture/file-tree.md) — Complete project file listing with per-file descriptions. (2026-12-04)

## Global Patterns

- [Gestalt Gauntlet Loop](pages/concepts/gestalt-gauntlet-loop.md) — A scoring loop where N surfaces (16 in the first run: home both modes, inbox, 3 backlog tabs, work item, projects, 7 settings tabs, runs) ge… (2026-12-08)
- [Grill this idea flow](pages/concepts/grill-this-idea-flow.md) — On the Ideate tab, a rough idea can be 'grilled' — pi asks the questions whose answers change the work. Short answers plus the idea are move… (2026-12-08)
- [Agent ecosystem map: skills vs plugins vs sub-agents](pages/concepts/agent-ecosystem-map.md) — Four layers: **agentskills.io** is the open spec for a *skill* (folder with `SKILL.md` + YAML frontmatter, progressive disclosure). **agent-… (2026-12-06)
- [Global spacing system via .page flex rhythm](pages/concepts/global-spacing-system-via-page-flex-rhythm.md) — `.page` is now a single flex container with `gap: 24px` from `--sp-6`; per-page margins that fought the rhythm were removed. Existing pages … (2026-12-05)
- [Registry as read-scope (disconnect hides, never deletes)](pages/concepts/registry-read-scope-hides-never-deletes.md) — The project registry is the read-scope for ALL mailbox data: every read path (inbox tabs, counts, feed, rail board, Chief's tools, project s… (2026-12-05)
- [The dev's five jobs-to-be-done (J1–J5)](pages/concepts/the-dev-s-five-jobs-to-be-done-j1-j5.md) — The conductor app's UX bar is defined as five concrete dev jobs derived from the codebase's own surface (five surfaces, light + dark, plus t… (2026-12-04)

<!-- wiki-memory:end -->
