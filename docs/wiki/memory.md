---
okf_version: "0.2"
---

<!-- wiki-memory:start -->
# Memory — the live contract

Auto-generated digest of the most recent conventions, decisions, rules and
development patterns, plus architecture and global patterns — newest first.
The actual files live in the wiki subfolders; follow the links (clickable in /wiki).
Regenerated on every wiki write and on wiki_mark_synced. Generated 2026-12-06T11:20:18.373Z.

## Recent Decisions

- [Chief's archetype stack ported onto work types (versioned graphs + process chat + pele diagrams)](decisions/chief-s-archetype-stack-ported-onto-work-types-versioned-gra.md) — **Decision (accepted, 2026-12-06).** `/work-types` now carries chief's full archetype stack, ported from E:\plugins.monster\chief (src/lib/s… (2026-12-06)
- [Zeroshot-native thin manager for monster.work webapp](decisions/zeroshot-native-thin-manager-for-monster-work.md) — ADR-0021 — Recommended (a): the webapp keeps intake → work item → linked zeroshot run id and launches runs via named zeroshot profiles; feed… (2026-12-06)
- [Archetype controls become 'Work types' feature](decisions/archetype-controls-become-work-types-feature.md) — Ported chief's archetype controls into monster.work as **work types** (user explicitly rejected the 'archetype' name): `/work-types` overvie… (2026-12-06)
- [UI offers only engine-wired delivery levels (pr/ship stay stubbed out of the picker)](decisions/ui-offers-only-wired-delivery-levels.md) — **Decision (UX honesty pass, 2026-12-04 — accepted).** The delivery picker and gate copy may never promise what the engine cannot do. `deliv… (2026-12-06)
- [Adopt Midday design language, ported to Svelte (patterns only)](decisions/adopt-midday-design-language-ported-to-svelte.md) — Full visual replacement of the warm ivory/clay editorial palette with Midday's monochrome zinc language: primary `#18181b`, muted/border `#e… (2026-12-06)
- [Archetype profiles ship as standalone zeroshot cluster configs](decisions/archetype-profiles-standalone-zeroshot-configs.md) — app/src/lib/server/profiles/{bugfix,feature,chore}.json are copies of zeroshot 7.0.1's base templates (single-worker / worker-validator / de… (2026-12-06)
- [Chat-first homepage: pi conductor with six ledger tools and action chips](decisions/chat-first-homepage-pi-conductor-action-chips.md) — Built 2026-12-03: the monster.work homepage (`/`) is now a **chat-first conductor** — a persistent pi session embedded in-process (ADR-0020 … (2026-12-06)
- [In-process pi embed (Jantje pattern) for backend intelligence](decisions/in-process-pi-embed-jantje-pattern.md) — ADR-0020 — Per user directive, the backend embeds pi in-process rather than as an external service, following the Jantje pattern from E:\.de… (2026-12-06)
- [monster.work app core: zeroshot execution + in-process pi runtime, fresh start](decisions/monster-work-app-core-zeroshot-execution.md) — ADR-0019 — Refined during the grill-docs session (2026-12-03): the `app/` rebuild is a **fresh app with no history** — no migration of `~/.c… (2026-12-06)
- [Chief sessions + project registry (blank-start conductor, pi files as truth, register-before-work)](decisions/chief-sessions-and-project-registry.md) — **Decision (accepted, 2026-12-05).** Three connected changes to the conductor surface: (2026-12-05)
- [E2E testing strategy: boot real adapter-node server in isolation](decisions/e2e-testing-strategy-boot-real-adapter-node.md) — Adopted the `e2e-testing-patterns` skill as the project's standing E2E method. Tests build the real adapter-node output (`build/index.js`) a… (2026-12-04)
- [Launch-from-web via monster:// protocol handler](decisions/launch-from-web-via-monster-protocol-handler.md) — The monster:// URL protocol (one-time `npm run install-launcher`) lets the Doorway's Launch button start the local app — or, as `monster://l… (2026-12-04)
- [Pairing gate replaces window.prompt — the hosted SPA renders no ledger until its server accepts it](decisions/pairing-gate-replaces-window-prompt.md) — **Decision (gauntlet r4, J5 — accepted).** The hosted SPA (adapter-static) no longer prompts for the pairing token with `window.prompt` insi… (2026-12-04)
- [System-check endpoint GET /api/capabilities](decisions/system-check-endpoint-get-api-capabilities.md) — The local server answers GET /api/capabilities with ten timeboxed pass/fail probes — node, platform, git, zeroshot CLI, pi credentials, pi C… (2026-12-04)
- [Chief parity is the bar for monster.work; 'thin manager' reinterpreted](decisions/chief-parity-is-the-bar-for-monster-work.md) — ADR-0018 planned a full product port from chief to monster.work, but the Q5 'thin manager' phrasing was misread as license to drop core feat… (2026-12-03)

## Active Rules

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
- [Railway app service serves static SPA only, never the API](rules/railway-app-service-serves-static-spa-only.md) — The Host-header gate in the API server intentionally 421s any non-loopback Host (fail-closed local server). Therefore any public deploy (e.g… (2026-12-03)
- [Stop endpoint required to kill runaway pi turns](rules/stop-endpoint-required-to-kill-runaway-pi-turns.md) — When integrating long-running agent turns, always expose an explicit stop/kill endpoint — it is the only reliable way to terminate a runaway… (2026-12-03)

## Preferences & Conventions

- [Annotation house style: monsterlook + bright 4-color palette](preferences/annotation-house-style-monsterlook-bright-4-color.md) — For any annotated screenshots produced via the annotate plugin / AInotate (skill `annotate`, `/annotate` command): (2026-12-06)
- [Call them work types, not archetypes](preferences/call-them-work-types-not-archetypes.md) — User explicitly renamed the chief-inspired feature: never call the per-type controls 'archetypes' — the term is 'work types' (`/work-types`)… (2026-12-05)
- [All testing uses the e2e-testing-patterns skill (Playwright)](preferences/all-testing-uses-the-e2e-testing-patterns-skill.md) — All monster.work testing follows the **e2e-testing-patterns skill** (`E:\skills.te9.dev\e2e-testing-patterns\SKILL.md`, with `references/det… (2026-12-04)
- [Rename site CTA to "Launch the app" pointing at app.monster.work](preferences/rename-site-cta-to-launch-the-app.md) — The user wants the monster.work launch CTA relabeled to **"Launch the app"** and to open `https://app.monster.work`. Also remove the "contin… (2026-12-04)
- [Gauntlet acceptance: ≥9/10 with light mode default](preferences/gauntlet-acceptance-9-10-with-light-mode-default.md) — User sets gauntlet-loop completion bars explicitly (this redesign: done only at ≥9/10 against Midday reference screenshots). App must includ… (2026-12-04)
- [Stack preferences live at E:\stack-preferences-smb.md](preferences/stack-preferences-live-at-e-stack-preferences-smb.md) — The user maintains canonical stack preferences in `E:\stack-preferences-smb.md`, to be applied "where applicable" to any rebuild. Key deltas… (2026-12-03)

## Recent Learnings — development patterns

- [Pairing token survives server restarts via localStorage](learnings/pairing-token-survives-server-restarts-via-localstorage.md) — The hosted SPA tab holds its pairing token in localStorage, so restarting the local server does not force re-pairing; an untokened request g… (2026-12-06)
- [Old local server must be killed by exact PID tree before relaunch](learnings/old-local-server-must-be-killed-by-exact-pid-tree-before-rel.md) — The local server persists across restarts; identify the old process (e.g. PID running `node app\scripts\start.mjs`) and kill that exact tree… (2026-12-06)
- [Chrome reports a refused local-server connection as a CORS failure](learnings/chrome-reports-a-refused-local-server-connection-as-a-cors-f.md) — When the local server (127.0.0.1:5190) is down during a restart, the hosted SPA's preflight gets connection-refused, and Chrome surfaces it … (2026-12-06)
- [Hosted SPA deploys via Railway auto-deploy from GitHub push](learnings/hosted-spa-deploys-via-railway-auto-deploy-from-github-push.md) — Pushing to GitHub triggers the Railway `app` service to build and deploy automatically (no railway.json in-repo; build config lives on Railw… (2026-12-06)
- [E2E server needs MONSTER_FAKE_CHAT explicitly and Git Bash mangles flags](learnings/e2e-server-needs-monster-fake-chat-explicitly-and-git-bash-m.md) — The fake-chat seam in env.ts must be passed to the server process at launch — setting it only for the client script does nothing. Also Git B… (2026-12-06)
- [FACTS lookup in work-type-graphs selected an unaliased column](learnings/facts-lookup-in-work-type-graphs-selected-an-unaliased-colum.md) — The `FACTS` query in `work-type-graphs.ts` selected `version` without an `AS v` alias but the code read the row's `.v` property, so it alway… (2026-12-06)
- [E2E seams for the work-type graph chat: MONSTER_FAKE_CHAT + fresh temp home](learnings/e2e-seams-for-the-work-type-graph-chat-monster-fake-chat-fre.md) — Two seams made the chief-stack port testable end to end without a model or the user's real data: (2026-12-06)
- [Tiny boxes can't hold a full-size disc](learnings/tiny-boxes-can-t-hold-a-full-size-disc.md) — A 54px-wide rail cannot hold a 44px disc without covering its icons, so the busyness fallback is not just for text — narrow sections (like i… (2026-12-06)
- [Edit targets: code to __init__.py, version to pyproject.toml](learnings/edit-targets-code-to-init-py-version-to-pyproject.md) — In this package, code edits go to `__init__.py` while the version bump goes to `pyproject.toml` — easy to write the version change into the … (2026-12-06)
- [monsterlook ctx.rects placement + busyness fallback](learnings/monsterlook-ctx-rects-placement-busyness-fallback.md) — In `monsterlook`, the look function receives `ctx.rects` (resolved mark rects) in the render context, so a look can pin decorations (e.g. nu… (2026-12-06)
- [Badge placement planner semantics](learnings/badge-placement-planner-semantics.md) — Per-mark `"badge"` values (`tl tr bl br l r t b none`) are honored via a +25 scoring head start for the requested corner; if that spot would… (2026-12-06)
- [uv tool caches stale local wheels unless version bumped](learnings/uv-tool-caches-stale-local-wheels-unless-version.md) — `uv tool install --with <local-dir>` reused the cached `0.1.0` wheel after `monsterlook` source changes, so renders silently used old code. … (2026-12-06)
- [AInotate look system internals](learnings/ainotate-look-system-internals.md) — AInotate's `--look` flag accepts installed look packages; the `neat` look mentioned in docs is a hypothetical example name with no PyPI pack… (2026-12-06)
- [`foundry doc` overwrites hand-written README sections](learnings/foundry-doc-overwrites-hand-written-readme.md) — Running `foundry doc` regenerates the package README and strips any hand-written sections. After regenerating docs, always re-check the READ… (2026-12-06)
- [Screenshot deliverables convention: Pictures/AInotate plus project .monster/annotate copy](learnings/screenshot-deliverables-convention-pictures.md) — AInotate screenshot output lands in `C:\Users\PTW\Pictures\AInotate\` (canonical, newest files) and is also copied to the project's `E:\mons… (2026-12-06)
- [AInotate targeting gotchas: 0-based nth, substring rects, label placement](learnings/ainotate-targeting-gotchas-0-based-nth-substring.md) — Targets with `nth` are 0-based. Text targets match substrings, which can resolve to a small text span's rect instead of the full element — p… (2026-12-06)
- [AInotate: annotate vs shoot, validation, and Windows quirks](learnings/ainotate-annotate-vs-shoot-validation-and-windows.md) — Existing images must use `ainotate annotate`, not `shoot` — the strict validator rejects specs with the wrong command, which is the document… (2026-12-06)
- [Plugins can't ship slash-prompts; templates live in ~/.pi/agent/prompts/](learnings/plugins-can-t-ship-slash-prompts-templates-live.md) — pi plugins cannot natively provide slash-command prompt templates — the plugin `commands` block only runs CLIs. To ship a `/annotate`-style … (2026-12-06)
- [AInotate spec mechanics on Windows (annotate plugin e2e)](learnings/ainotate-spec-mechanics-on-windows-annotate-plugin.md) — Discovered while building + e2e-testing the `annotate` plugin (E:\plugins.monster\annotate) against app.monster.work on Windows 11, 2026-12-… (2026-12-06)
- [AI-annotates-screenshot tool landscape](learnings/ai-annotates-screenshot-tool-landscape.md) — For the goal 'LLM screenshots an image and draws annotations on elements', the fitting tools are: **AInotate** (MCP server + CLI, AGPL-3.0, … (2026-12-06)

## Architecture

- [File tree](architecture/file-tree.md) — Complete project file listing with per-file descriptions. (2026-12-04)

## Global Patterns

- [Agent ecosystem map: skills vs plugins vs sub-agents](pages/concepts/agent-ecosystem-map.md) — Four layers: **agentskills.io** is the open spec for a *skill* (folder with `SKILL.md` + YAML frontmatter, progressive disclosure). **agent-… (2026-12-06)
- [Global spacing system via .page flex rhythm](pages/concepts/global-spacing-system-via-page-flex-rhythm.md) — `.page` is now a single flex container with `gap: 24px` from `--sp-6`; per-page margins that fought the rhythm were removed. Existing pages … (2026-12-05)
- [Registry as read-scope (disconnect hides, never deletes)](pages/concepts/registry-read-scope-hides-never-deletes.md) — The project registry is the read-scope for ALL mailbox data: every read path (inbox tabs, counts, feed, rail board, Chief's tools, project s… (2026-12-05)
- [The dev's five jobs-to-be-done (J1–J5)](pages/concepts/the-dev-s-five-jobs-to-be-done-j1-j5.md) — The conductor app's UX bar is defined as five concrete dev jobs derived from the codebase's own surface (five surfaces, light + dark, plus t… (2026-12-04)

<!-- wiki-memory:end -->
