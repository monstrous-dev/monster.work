---
okf_version: "0.2"
---

<!-- wiki-memory:start -->
# Memory — the live contract

Auto-generated digest of the most recent conventions, decisions, rules and
development patterns, plus architecture and global patterns — newest first.
The actual files live in the wiki subfolders; follow the links (clickable in /wiki).
Regenerated on every wiki write and on wiki_mark_synced. Generated 2026-12-08T23:01:50.118Z.

## Recent Decisions

- [Direct | managed work sessions: the main chat becomes a two-brain workbench](decisions/direct-managed-work-sessions.md) — **Decision (accepted, 2026-12-08).** One canvas, two brains, a switch — managed boots every time; direct is armed per project and restricted… (2026-12-08)
- [Pairing gate replaces window.prompt — the hosted SPA renders no ledger until its server accepts it](decisions/pairing-gate-replaces-window-prompt.md) — **Decision (gauntlet r4, J5 — accepted).** The hosted SPA (adapter-static) no longer prompts for the pairing token with `window.prompt` insi… (2026-12-08)
- [Dev servers run until explicitly stopped](decisions/dev-servers-run-until-explicitly-stopped.md) — User decision: a dev server started from the preview chip persists across tab close, mode switch, and app-server restart (pid recorded in DB… (2026-12-08)
- [Direct/managed work sessions spec locked in](decisions/direct-managed-work-sessions-spec-locked-in.md) — Spec at `docs/specs/2026-12-08-direct-managed-work-sessions.md` defines direct work sessions with full project folder access (read/edit/bash… (2026-12-08)
- [Direct | managed work-session modes with managed as default](decisions/direct-managed-work-session-modes.md) — The main project chat becomes the workbench with a mode switch. **Managed** (default) is the existing conductor plus five steering tools (`r… (2026-12-08)
- [monster.work moves to port 47190 and serves no local UI](decisions/monster-work-port-47190-no-local-ui.md) — monster.work's local server moves from 5190 to **47190**. That port is unassigned, sits below the Windows ephemeral range (49152 and up), an… (2026-12-08)
- [Adopt Midday design language, ported to Svelte (patterns only)](decisions/adopt-midday-design-language-ported-to-svelte.md) — Full visual replacement of the warm ivory/clay editorial palette with Midday's monochrome zinc language: primary `#18181b`, muted/border `#e… (2026-12-08)
- [UI vocabulary: 'work type' replaces 'archetype' everywhere](decisions/ui-vocabulary-work-type-replaces-archetype.md) — An existing naming decision mandates 'work type' as the domain term. During the UI audit, stale 'archetype' wording was found in the new-ite… (2026-12-06)
- [Chief's archetype stack ported onto work types (versioned graphs + process chat + pele diagrams)](decisions/chief-s-archetype-stack-ported-onto-work-types.md) — **Decision (accepted, 2026-12-06).** `/work-types` now carries chief's full archetype stack, ported from E:\plugins.monster\chief (src/lib/s… (2026-12-06)
- [Zeroshot-native thin manager for monster.work webapp](decisions/zeroshot-native-thin-manager-for-monster-work.md) — ADR-0021 — Recommended (a): the webapp keeps intake → work item → linked zeroshot run id and launches runs via named zeroshot profiles; feed… (2026-12-06)
- [Archetype controls become 'Work types' feature](decisions/archetype-controls-become-work-types-feature.md) — Ported chief's archetype controls into monster.work as **work types** (user explicitly rejected the 'archetype' name): `/work-types` overvie… (2026-12-06)
- [UI offers only engine-wired delivery levels (pr/ship stay stubbed out of the picker)](decisions/ui-offers-only-wired-delivery-levels.md) — **Decision (UX honesty pass, 2026-12-04 — accepted).** The delivery picker and gate copy may never promise what the engine cannot do. `deliv… (2026-12-06)
- [Archetype profiles ship as standalone zeroshot cluster configs](decisions/archetype-profiles-standalone-zeroshot-configs.md) — app/src/lib/server/profiles/{bugfix,feature,chore}.json are copies of zeroshot 7.0.1's base templates (single-worker / worker-validator / de… (2026-12-06)
- [Chat-first homepage: pi conductor with six ledger tools and action chips](decisions/chat-first-homepage-pi-conductor-action-chips.md) — Built 2026-12-03: the monster.work homepage (`/`) is now a **chat-first conductor** — a persistent pi session embedded in-process (ADR-0020 … (2026-12-06)
- [In-process pi embed (Jantje pattern) for backend intelligence](decisions/in-process-pi-embed-jantje-pattern.md) — ADR-0020 — Per user directive, the backend embeds pi in-process rather than as an external service, following the Jantje pattern from E:\.de… (2026-12-06)

## Active Rules

- [Dashboard rail rows must mirror .home-top geometry](rules/dashboard-rail-rows-must-mirror-home-top-geometry.md) — In the dashboard, secondary rows (close/open toggle buttons, board card) must always align with the primary row they sit beside (Managed/Dir… (2026-12-08)
- [All icons must use official Lucide data](rules/all-icons-must-use-official-lucide-data.md) — As of the 2025 icon sweep (commit 22146fc), every icon in monster.work is exact official Lucide path data — inline SVGs were replaced agains… (2026-12-08)
- [Gauntlet fidelity bar: ≥90% per surface, no zero-score law](rules/gauntlet-fidelity-bar-90-per-surface-no-zero-score-law.md) — When running the Gestalt gauntlet on GUI redesigns, the completion criterion is every captured surface at or above 90% fidelity and no singl… (2026-12-08)
- [Design-consistency rule: reuse patterns across pages, not per-page styles](rules/design-consistency-rule-reuse-patterns-across-pages-not-per-.md) — Repeated user directive: the same patterns, components, spacing rhythm (24px header rhythm), tabs, and elements must appear on every page an… (2026-12-08)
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
- [Format only touched files, not the repo](rules/format-only-touched-files-not-the-repo.md) — When running the gate, apply prettier/eslint fixes only to files modified in the current turn. The repo has ~25 pre-existing prettier-drift … (2026-12-04)
- [Browser-integration tests need spawn-aware timeouts](rules/browser-integration-tests-spawn-aware-timeouts.md) — Vitest's 5s default is too tight for tests that spawn real processes. `probeVersion` was flaky because it did four real spawns; giving it a … (2026-12-04)
- [Node adapter last](rules/node-adapter-last.md) — When running multiple adapter builds, always run the **node adapter build last**, then restart the local server by PID only, so the served `… (2026-12-04)
- [Design-loop briefs carry pixel targets, and the builder proves them with a DOM measurement](rules/design-loop-briefs-pixel-targets-and-proof.md) — When briefing a builder in a design gauntlet, every spacing/hierarchy fix carries **measured numbers** (before → target), not adjectives. (2026-12-04)
- [Perception audits need a different loop than visual-language audits](rules/perception-audits-differ-from-visual-language.md) — A visual-language loop (e.g., judging against Midday tokens) makes the *tokens* right but cannot see *perception* problems — grouping, focus… (2026-12-04)
- [Vision via the dedicated vision agent; verify after worker stream death](rules/vision-via-the-dedicated-vision-agent-verify.md) — For vision/pixel-judging needs, use the vision agent at `C:\Users\PTW\.pi\agent\agents\vision-agent.md` (its model `zai/glm-5.3-flash` saw a… (2026-12-04)
- [Repeat nginx security headers in every location that sets add_header](rules/repeat-nginx-security-headers-in-every-location.md) — nginx inherits the server block's `add_header` directives into a location **only when that location declares no `add_header` of its own**. A… (2026-12-03)
- [Never rebuild under a live adapter-node server — stop, build, start](rules/never-rebuild-under-live-adapter-node-server.md) — SvelteKit hashes every chunk with a per-build seed; the server lazy-imports route chunks from build/ and Node's ESM loader caches failed res… (2026-12-03)
- [Shared zod-issue formatter: import describeZodIssues from $lib/server/validation, never re-implement](rules/shared-zod-issue-formatter-describezodissues.md) — 400 error strings from zod safeParse failures must come from describeZodIssues in $lib/server/validation — never a local copy of the formatt… (2026-12-03)
- [Never import types from transitive deps; use SDK re-exports](rules/never-import-types-from-transitive-deps.md) — `@earendil-works/pi-ai` is only hoisted transitively, so importing `JsonValue` from it is fragile. Prefer types re-exported by the direct de… (2026-12-03)

## Preferences & Conventions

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

- [Chat surfaces share one class set](learnings/chat-surfaces-share-one-class-set.md) — The home conductor, work-item panel, and direct sessions chat views all share a single set of chat transcript classes, so a style change the… (2026-12-08)
- [Local prod restart order matters](learnings/local-prod-restart-order-matters.md) — Restarting the local production server during a rebuild caused stale-chunk regressions. Correct order: kill the server BEFORE running the re… (2026-12-08)
- [Self-hosted Geist fonts across app and doorway](learnings/self-hosted-geist-fonts-across-app-and-doorway.md) — app.monster.work serves Geist and Geist Mono via `@fontsource-variable` woff2 files emitted as hashed static assets by the SvelteKit build (… (2026-12-08)
- [Typography system: Geist + Geist Mono split](learnings/typography-system-geist-geist-mono-split.md) — The app uses two self-hosted variable fonts via `@fontsource-variable/geist` and `@fontsource-variable/geist-mono` (OFL-1.1, latin/latin-ext… (2026-12-08)
- [Measuring hidden elements picks the wrong target in closed-state layouts](learnings/measuring-hidden-elements-picks-the-wrong-target-in-closed-s.md) — When verifying geometry of the minimized sidebar, the element grab picked the hidden toggle instead of the reopen handle, yielding bogus coo… (2026-12-08)
- [app.css is vulnerable to silent byte-level corruption; recover via git HEAD + selective re-apply](learnings/app-css-is-vulnerable-to-silent-byte-level-corruption-recove.md) — A working copy of `app.css` was found byte-corrupted across the whole file (e.g. `/*` comment openers lost, periods morphing into random let… (2026-12-08)
- [Rebuilding under a running adapter-node server breaks lazy chunks — 500s that look like CORS failures](learnings/rebuilding-under-a-running-adapter-node-server-breaks-lazy-c.md) — **Symptom (2026-12-08):** the hosted SPA at app.monster.work suddenly failed every cross-origin call with "blocked by CORS policy: No 'Acces… (2026-12-08)
- [Sidebar minimized-state geometry pitfalls](learnings/sidebar-minimized-state-geometry-pitfalls.md) — Implementing the minimized right-panel gutter required three corrections: an 'open sidebar' handle placed outside the aside sits ~28px off t… (2026-12-08)
- [Right rail divider uses sticky 100vh trick](learnings/right-rail-divider-uses-sticky-100vh-trick.md) — The right sidebar hairline (`.rail-col`) is made full-height by `position: sticky; height: 100vh` with a negative top margin pulling it over… (2026-12-08)
- [Left rail is organized into 3 Gestalt modules](learnings/left-rail-is-organized-into-3-gestalt-modules.md) — The sidebar was restructured from 6 bordered boxes into 3 true modules: **Board** (live facts card where zero counts dim with their whole ro… (2026-12-08)
- [Collapsible sidebar padding/border leaves a sliver unless zeroed in closed state](learnings/collapsible-sidebar-padding-border-leaves-a-sliver-unless-ze.md) — The right sidebar's width transition alone couldn't reach true 0px: its own padding + border-width kept a ~25px sliver visible when "closed"… (2026-12-08)
- [Hidden slide-out rail needs delayed visibility toggle](learnings/hidden-slide-out-rail-needs-delayed-visibility-toggle.md) — When the sidebar rail slides out (closed), the closed state measures correctly (~1px rail), but the rail's internal button remains in the ac… (2026-12-08)
- [Popovers need a positioned anchor element](learnings/popovers-need-a-positioned-anchor-element.md) — Popover/absolute positioning in this UI falls back to the nearest positioned ancestor. `.switch-anchor` (home) has `position: relative`, but… (2026-12-08)
- [max-width: 0 column clamp hides cell content](learnings/max-width-0-column-clamp-hides-cell-content.md) — The settings runtime page used `max-width: 0` on the RUN column (presumably with overflow/ellipsis) to force truncation, which clamps the ce… (2026-12-08)
- [Playwright reuseExistingServer serves a stale build — rebuild + kill port before visual audits](learnings/playwright-reuseexistingserver-serves-a-stale-build-rebuild-.md) — **Discovery (2026-12-08 gauntlet):** `app/playwright.config.ts` uses `reuseExistingServer: !process.env.CI` with `webServer.command: 'node b… (2026-12-08)
- [Storage demo row FAIL was an unlabeled toggle](learnings/storage-demo-row-fail-was-an-unlabeled-toggle.md) — In the storage surface demo, the toggle lacked a `Visibility` label and legible state words; this was its only FAIL in the 15/18 score and w… (2026-12-08)
- [Bar ≥17/18 with no zero laws gates builder rounds](learnings/bar-17-18-with-no-zero-laws-gates-builder-rounds.md) — The quality loop's acceptance bar for each UI surface is ≥17/18 critic score with no zero-score laws. Surfaces below the bar after a critic … (2026-12-08)
- [Reaped job outputs lose full bodies, only tails persist](learnings/reaped-job-outputs-lose-full-bodies-only-tails-persist.md) — Once background jobs are reaped, their full outputs are no longer retrievable — only the trailing tail survives. Any critique or build outpu… (2026-12-08)
- [Idempotent boot seeds need an explicit success write](learnings/idempotent-boot-seeds-need-an-explicit-success-write.md) — The demo seed initially passed tests with the success path never writing the `demo_seeded` ledger key — idempotency silently depended on an … (2026-12-08)
- [Project hide flag must cover every read surface](learnings/project-hide-flag-must-cover-every-read-surface.md) — Making the Demo project hideable revealed that 'hide a project' touches every listing/query path: board reads, backlog queries, the project … (2026-12-08)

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
