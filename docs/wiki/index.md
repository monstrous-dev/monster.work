---
okf_version: "0.2"
---

# Project Knowledge Wiki

<!-- wiki-nav:start -->
## Navigation map

Auto-generated detailed index of every docs/wiki/ concept — the map the LLM uses to locate information. 77 concept(s). Regenerated on init and on wiki_mark_synced. Generated 2026-12-04T13:04:17.354Z.

Each entry: [title](concept-id.md) — description. Links are clickable in /wiki; pass the concept-id (link target minus .md) to wiki_get.

### Core concepts

- [Glossary](glossary.md) — Key terms for this project.
- [Overview](overview.md) — What this project contains and its structure.

### Architecture

- [File tree](architecture/file-tree.md) — Complete project file listing with per-file descriptions.

### Pages

- [Chief online surface handoff spec (option A)](pages/artifacts/chief-online-surface-handoff-spec-option-a.md) — Approved handoff spec for chief's two-surface architecture: static marketing homepage + hosted static SPA (`app.<domain>`) that serves chief's UI and calls the 
- [GalaxyBrain-style landing page content](pages/artifacts/galaxybrain-style-landing-page-content.md) — Website landing page expanded with: "What happens when you launch" walkthrough, how-it-works with mono examples, three copyable real-use-case intakes, a "For AI
- [monster.work chat-first homepage](pages/artifacts/monster-work-chat-first-homepage.md) — The monster.work homepage was redesigned as a chat UI purpose-built for the pi features and zero-shot capabilities, targeting developer/knowledge-worker workflo
- [monster.work Railway deployment](pages/artifacts/monster-work-railway-deployment.md) — Project 430e0d67 on Railway with two services: `site` (https://monster.work — doorway) and `app` (https://app.monster.work — app SPA). Both multi-stage Docker b
- [The dev's five jobs-to-be-done (J1–J5)](pages/concepts/the-dev-s-five-jobs-to-be-done-j1-j5.md) — The conductor app's UX bar is defined as five concrete dev jobs derived from the codebase's own surface (five surfaces, light + dark, plus the hosted SPA's unpa
- [Midday as the styling reference bar](pages/entities/midday-as-the-styling-reference-bar.md) — Midday is the named visual bar for the redesign gauntlet (target ≥9/10 against its real pixels). Two registers: the **marketing site** (dark, near-black `#0d0d0
- [Monster Work MVP monorepo](pages/entities/monster-work-mvp-monorepo.md) — New project structure: `site/` (Doorway marketing site), `app/` (SvelteKit app on loopback port 5190, home dir `~/.monster.work`). Core loop is intake → zerosho
- [pi in-process runtime (src/lib/server/pi.ts)](pages/entities/pi-in-process-runtime-src-lib-server-pi-ts.md) — Follows the Jantje pattern doc: `createAgentSession`, app-owned `agentDir` at `~/.monster.work/pi-agent` (auth/models/settings copied from `~/.pi/agent`), `Mode
- [Zeroshot profile configs (src/lib/server/profiles/)](pages/entities/zeroshot-profile-configs-src-lib-server-profiles.md) — Three standalone zeroshot cluster configs bundled with the app — bugfix (debug-workflow), feature (worker-validator), chore (single-worker) — copies of zeroshot 7.0.1's base templates with task_type defaulted, so --config works without zeroshot's conductor.
- [Zeroshot run launcher (src/lib/server/zeroshot.ts)](pages/entities/zeroshot-run-launcher-src-lib-server-zeroshot-ts.md) — The zeroshot execution core — buildZeroshotArgs (file-based input, --no-isolation, pi provider, receipt, profile precedence), writeBundledProfile, profileConfigArg, live-run registry with kill-by-recorded-pid, and the receipt parser bridging runs to the ledger.
- [Page Templates](pages/TEMPLATES.md) — Reference templates for Concept, Entity, and Artifact pages. Follow these when using wiki_note_page.

### Decisions

- [Adopt Midday design language, ported to Svelte (patterns only)](decisions/adopt-midday-design-language-ported-to-svelte.md) — Full visual replacement of the warm ivory/clay editorial palette with Midday's monochrome zinc language: primary `#18181b`, muted/border `#e4e4e7`, tag backgrou
- [Archetype profiles ship as standalone zeroshot cluster configs](decisions/archetype-profiles-standalone-zeroshot-configs.md) — app/src/lib/server/profiles/{bugfix,feature,chore}.json are copies of zeroshot 7.0.1's base templates (single-worker / worker-validator / debug-workflow, MIT) with task_type defaulted; buildZeroshotArgs resolves authored $MONSTER_WORK_HOME/profiles/<name>.json → bundled → bare name; default passes no flag.
- [Chat-first homepage: pi conductor with six ledger tools and action chips](decisions/chat-first-homepage-pi-conductor-action-chips.md) — Built 2026-12-03: the monster.work homepage (`/`) is now a **chat-first conductor** — a persistent pi session embedded in-process (ADR-0020 pattern) with exactl
- [Chief parity is the bar for monster.work; 'thin manager' reinterpreted](decisions/chief-parity-is-the-bar-for-monster-work.md) — ADR-0018 planned a full product port from chief to monster.work, but the Q5 'thin manager' phrasing was misread as license to drop core features. It actually me
- [In-process pi embed (Jantje pattern) for backend intelligence](decisions/in-process-pi-embed-jantje-pattern.md) — ADR-0020 — Per user directive, the backend embeds pi in-process rather than as an external service, following the Jantje pattern from E:\.dev-patterns\pi-dev-in-process-ag
- [Launch-from-web via monster:// protocol handler](decisions/launch-from-web-via-monster-protocol-handler.md) — The monster:// URL protocol (one-time `npm run install-launcher`) lets the Doorway's Launch button start the local app: probe /healthz, start the server detached if down, open the browser.
- [Monorepo hosts monster.work as the product home (site/ + app/)](decisions/monorepo-monster-work-site-app.md) — The monorepo splits into `site/` (Doorway) and `app/` — a complete rebuild of chief, renamed **monster.work**, per the user's stack preferences file (`E:\stack-
- [monster.work app core: zeroshot execution + in-process pi runtime, fresh start](decisions/monster-work-app-core-zeroshot-execution.md) — ADR-0019 — Refined during the grill-docs session (2026-12-03): the `app/` rebuild is a **fresh app with no history** — no migration of `~/.chief/data`. Its execution core 
- [Pairing gate replaces window.prompt — the hosted SPA renders no ledger until its server accepts it](decisions/pairing-gate-replaces-window-prompt-the-hosted-spa-renders-n.md) — **Decision (gauntlet r4, J5 — accepted).** The hosted SPA (adapter-static) no longer prompts for the pairing token with `window.prompt` inside `request()`. `req
- [Planned Railway wiring: Doorway at apex, App at app.monster.work](decisions/planned-railway-wiring-doorway-at-apex.md) — Domain plan: `monster.work` apex → Doorway (site service), `app.monster.work` → App service. Note the App surface will deploy as a page that loads but cannot re
- [System-check endpoint GET /api/capabilities](decisions/system-check-endpoint-get-api-capabilities.md) — The local server answers GET /api/capabilities with ten timeboxed pass/fail probes — node, platform, git, zeroshot CLI, pi credentials, pi CLI, ledger DB, APP_ORIGIN (the one expected false locally), pairing token, port — rendered as a System check card/strip in the SPA.
- [Zeroshot-native thin manager for monster.work webapp](decisions/zeroshot-native-thin-manager-for-monster-work.md) — ADR-0021 — Recommended (a): the webapp keeps intake → work item → linked zeroshot run id and launches runs via named zeroshot profiles; feed and approvals are zeroshot eve

### Rules

- [Design-loop briefs carry pixel targets, and the builder proves them with a DOM measurement](rules/design-loop-briefs-carry-pixel-targets-and-the-builder-prove.md) — When briefing a builder in a design gauntlet, every spacing/hierarchy fix carries **measured numbers** (before → target), not adjectives.
- [Never import types from transitive deps; use SDK re-exports](rules/never-import-types-from-transitive-deps.md) — `@earendil-works/pi-ai` is only hoisted transitively, so importing `JsonValue` from it is fragile. Prefer types re-exported by the direct dependency (`pi-coding
- [Never rebuild under a live adapter-node server — stop, build, start](rules/never-rebuild-under-live-adapter-node-server.md) — SvelteKit hashes every chunk with a per-build seed; the server lazy-imports route chunks from build/ and Node's ESM loader caches failed resolutions — building under a live server leaves unvisited routes 500-ing (ERR_MODULE_NOT_FOUND) even after the files come back.
- [Perception audits need a different loop than visual-language audits](rules/perception-audits-need-a-different-loop-than-visual-language.md) — A visual-language loop (e.g., judging against Midday tokens) makes the *tokens* right but cannot see *perception* problems — grouping, focus, and contradiction
- [Railway app service serves static SPA only, never the API](rules/railway-app-service-serves-static-spa-only.md) — The Host-header gate in the API server intentionally 421s any non-loopback Host (fail-closed local server). Therefore any public deploy (e.g. Railway `app` serv
- [Repeat nginx security headers in every location that sets add_header](rules/repeat-nginx-security-headers-in-every-location.md) — nginx inherits the server block's `add_header` directives into a location **only when that location declares no `add_header` of its own**. A location that sets
- [Shared zod-issue formatter: import describeZodIssues from $lib/server/validation, never re-implement](rules/shared-zod-issue-formatter-describezodissues.md) — 400 error strings from zod safeParse failures must come from describeZodIssues in $lib/server/validation — never a local copy of the formatter.
- [Stop endpoint required to kill runaway pi turns](rules/stop-endpoint-required-to-kill-runaway-pi-turns.md) — When integrating long-running agent turns, always expose an explicit stop/kill endpoint — it is the only reliable way to terminate a runaway turn. Evidence: pha
- [Vision via the dedicated vision agent; verify after worker stream death](rules/vision-via-the-dedicated-vision-agent-verify.md) — For vision/pixel-judging needs, use the vision agent at `C:\Users\PTW\.pi\agent\agents\vision-agent.md` (its model `zai/glm-5.3-flash` saw a transient "does not

### Learnings

- [A 9/9 visual language can score 7/18 on Gestalt: perception ≠ styling](learnings/a-9-9-visual-language-can-score-7-18-on-gestalt.md) — Two gauntlet loops on the same app taught two different lessons. The **Midday loop** (20 rounds) scored *visual language* against a reference product — tokens,
- [A deadline must resolve before its synchronous kill — and its test should own the clock](learnings/a-deadline-must-resolve-before-its-synchronous-kill-and-its-.md) — The flake
- [ADR-0022 parked the protocol handler, now un-parked](learnings/adr-0022-parked-the-protocol-handler-now-un-parked.md) — ADR-0022 previously parked the custom protocol handler decision; it was un-parked to record the `monster://` launcher approach. Check ADR-0022 before touching l
- [ADR numbering for chief/new-project chain](learnings/adr-numbering-for-chief-new-project-chain.md) — FINAL mapping for the monster.work chain: ADR-0019 zeroshot core, ADR-0020 in-process pi embed, ADR-0021 zeroshot-native thin manager + named profiles
- [CapabilityReport/CapabilitiesInfo type-name drift](learnings/capabilityreport-capabilitiesinfo-type-name-drift.md) — Found 2026-12-03 while syncing the wiki to the capabilities feature: `app/src/lib/types.ts` exports the system-check payload type as `CapabilitiesInfo`, but eve
- [Chief auto-resurrection re-dispatches stale items destructively](learnings/chief-auto-resurrection-re-dispatches-stale-items.md) — The `chief_check` tool auto-starts chief, and chief's own processor re-dispatched already-done items as zeroshot runs against `E:/monster.work/app` — overwritin
- [chief_check resurrects chief, re-runs stale items](learnings/chief-check-resurrects-chief-re-runs-stale-items.md) — Calling chief_check (or later, harness hooks with no call at all) can start E:\plugins.monster\chief\bin\serve.mjs via WMI on port 5191; its processor re-runs already-completed Stage items as zeroshot runs on the repo. Stop only via lock.json pid + taskkill /PID.
- [Chief intake filed for tracking delegates the task to a zeroshot cluster — a second writer on the same files](learnings/chief-intake-filed-for-tracking-delegates-the-task-to-a-zero.md) — What happened (2026-12-04, gauntlet r3 builder)
- [Chief process died silently for an hour; server availability cannot rely on manual starts](learnings/chief-process-died-silently-for-an-hour.md) — A real incident: the chief process died silently and the DB was dead for an hour before anyone noticed. Any remote-control surface (monster.work) must not assum
- [Chief resurrection vector and terminal drop state](learnings/chief-resurrection-vector-and-terminal-drop-state.md) — Chief (the autonomous worker service) has no Startup entry — its only resurrection vector was the **pi extension** (`chief.ts`, loaded from `~/.pi/agent/setting
- [Chief SPA build provenance has no natural source in the monorepo](learnings/chief-spa-build-provenance-has-no-natural-source.md) — Chief (E:/plugins.monster/chief) is not on GitHub, but the monorepo's `apps/app` must serve its adapter-static SPA build. Three options exist: (a) manual sync r
- [Chief vs zeroshot domain gap](learnings/chief-vs-zeroshot-domain-gap.md) — Zeroshot natively provides JSON graph profiles, per-run records, verdicts, human approvals, and Active Memory, but has no counterpart to chief's archetypes, ver
- [Dev server fixed on port 5190 with strictPort](learnings/dev-server-fixed-on-port-5190-with-strictport.md) — `npm run dev` in `app/` runs Vite at `127.0.0.1:5190` with `strictPort: true` (vite.config.ts) — it will never drift to another port. Since the production serve
- [dotenv loads from cwd, not project root](learnings/dotenv-loads-from-cwd-not-project-root.md) — The local server runs from `app/` via `scripts/start.mjs`, and `dotenv/config` resolves `.env` relative to the **current working directory**, not the repo root.
- [ego-browser notes for monster.work E2E](learnings/ego-browser-notes-for-monster-work-e2e.md) — Working notes for driving monster.work E2E through ego-browser (Stage D, 2026-12-03):
- [Gate bypass: Execute card offers 'Run with zeroshot' while classification pending](learnings/gate-bypass-execute-card-offers-run-with-zeroshot-while-clas.md) — The item page's Execute card presents a 'Run with zeroshot' primary action even when the item's classification is still pending, creating a real product path ar
- [GitHub push blocked: identities outside monstrous-dev org](learnings/github-push-blocked-identities-outside-monstrous.md) — Both signed-in GitHub identities (`creatuluw`, `hoipippeloi`) are outside the `monstrous-dev` org with read-only access to `monstrous-dev/monster.work`, and the
- [GoDaddy parking auto-restores the apex A record](learnings/godaddy-parking-auto-restores-the-apex-a-record.md) — When preparing the monster.work apex for Railway, clearing the parked `A @` record wasn't enough — GoDaddy automatically restored its parking `A @` record. The
- [Grill session settled six chief ADRs (0017–0022)](learnings/grill-session-settled-six-chief-adrs-0017-0022.md) — The grill-with-docs session produced settled ADRs 0017–0022 covering: pairing token auth, fresh rebuild as monorepo, zeroshot core, in-process pi, thin manager,
- [home-tools hit the app's singleton DB by design](learnings/home-tools-hit-the-app-s-singleton-db-by-design.md) — Tests for pi tools (`home-tools.ts`) can't use `freshDb()` — the tools operate on the real app's singleton DB, so test them against the real temp home, not an i
- [Hosted SPA fakes a working ledger when unpaired](learnings/hosted-spa-fakes-a-working-ledger-when-unpaired.md) — When unpaired, the hosted SPA (app.monster.work) renders a fake empty ledger — "A clean ledger. Nothing filed yet.", dead action chips, perpetual "Reconnecting…
- [Hydra pattern README.md is missing on disk — recoverable from the Recycle Bin](learnings/hydra-pattern-readme-md-is-missing-on-disk.md) — The authoritative pattern document `E:\.dev-patterns\pi-dev-in-process-agent-runtime\README.md` does NOT exist on disk (only `index.md` and the rendered `index.
- [import.meta.env.PUBLIC_* is never baked in SvelteKit — the hosted SPA's API origin was always empty](learnings/import-meta-env-public-is-never-baked-in-sveltekit-the-hoste.md) — **What happened (gauntlet r4, 2026-12-04).** `app/src/lib/client/api.ts` read the hosted SPA's API origin from `import.meta.env.PUBLIC_API_ORIGIN`, and the Dock
- [Midday gauntlet, 20 rounds to 9/9/9: what actually converged it](learnings/midday-gauntlet-20-rounds-to-9-9-9-what-actually.md) — The Midday gauntlet loop ran **20 rounds** (2026-12-03 → 12-04) and took monster.work from **Light 6 / Dark 7 / Doorway 8** to **9 / 9 / 9**. What made it conve
- [Midday gauntlet: the fetchable bar and the round-1 verdict](learnings/midday-gauntlet-the-fetchable-bar-and-the-round-1.md) — Gauntlet loop on the Midday restyle (2026-12-03). **Bar (fetchable):** Midday's live marketing site at 1440×900 (`C:/Users/PTW/ego/midday-bar/site-hero.png` — n
- [monster.work intake auto-runs a zeroshot cluster on the filing session's own tree](learnings/monster-work-intake-auto-runs-a-zeroshot-cluster.md) — Filing a work item at `POST http://127.0.0.1:5190/api/intake` (the chief-first gate) is not just tracking: monster.work's background processor classifies the ne
- [monster.work repo & Railway project are empty shells; domain parked at GoDaddy](learnings/monster-work-repo-railway-project-are-empty.md) — `monstrous-dev/monster.work` on GitHub and the existing `monster.work` Railway project both exist but contain nothing. The domain `monster.work` is owned and pa
- [node-adapter build tail can show stale/interleaved output](learnings/node-adapter-build-tail-can-show-stale.md) — Tailing a long build can catch interleaved or stale lines that look like crashes; the adapter-node build actually passes clean (`✓ built in 4.58s`, `✔ done`). T
- [Origin header breaks CSRF check on same-origin POSTs](learnings/origin-header-breaks-csrf-check.md) — Browsers send an `Origin` header even on same-origin POSTs, so the app's CSRF/origin check was rejecting every local form submit with 403. The check must allow
- [Pairing token seam for local vs hosted build](learnings/pairing-token-seam-for-local-vs-hosted-build.md) — The MVP uses an in-process pi with a token seam so the local loopback architecture can later be hardened/swapped against a hosted build without redesign. Deploy
- [pi SDK 1.8.0 deltas vs the Hydra pattern (1.6.1) that shaped monster.work's bridge](learnings/pi-sdk-1-8-0-deltas-vs-the-hydra-pattern-1-6-1.md) — Pinned `@earendil-works/pi-coding-agent` 1.8.0 for monster.work (`app/src/lib/server/pi.ts` + `chat.ts`). What differs from the 1.6.1 pattern and what it forced
- [pi SDK custom tools: noTools 'builtin' not 'all', defineTool generics, tool events](learnings/pi-sdk-custom-tools-notools-builtin-not-all.md) — Empirically confirmed on pi-coding-agent 1.8.0 while building the monster.work conductor (2026-12-03):
- [Railway app service is static-only by design](learnings/railway-app-service-is-static-only-by-design.md) — The Railway `app` service serves static files via nginx and takes **no app vars** — the API deliberately never leaves loopback (`127.0.0.1:5190`). Runtime confi
- [Railway deploys need an explicit target port on custom domains](learnings/railway-deploys-need-an-explicit-target-port.md) — After a successful Railway deployment, custom domains 502'd because the router showed "Target port: -". Railways does not infer the listening port from the Dock
- [Safe markdown-lite renderer: placeholder collision gotcha](learnings/safe-markdown-lite-placeholder-collision.md) — When implementing inline formatting by swapping spans for placeholders then applying later passes (bold/italic/code), placeholder tokens like `*` can themselves
- [SSE stream tests need explicit lifecycle cleanup](learnings/sse-stream-tests-need-explicit-lifecycle-cleanup.md) — Test helpers like `collect()` that read a live SSE generator must always `return()`/close, or a module-level `listeners` Set leaks across tests and detached tur
- [SvelteKit resolve typing; pass base path instead](learnings/sveltekit-resolve-typing-pass-base-path-instead.md) — SvelteKit's `resolve` is a generic function that TS won't unify with `(p: string) => string`; cleanest fix is to design APIs to take the plain `base` string fro
- [UI scale mismatches measured, not eyeballed](learnings/ui-scale-mismatches-measured-not-eyeballed.md) — The visual-hierarchy complaints were quantified in the live DOM: home transcript uses uniform 8px block gaps with headings at body size/weight (13.5px/400), so 
- [Windows node resolves POSIX /tmp to cwd drive](learnings/windows-node-resolves-posix-tmp-to-cwd-drive.md) — Git Bash rewrites `/tmp` to a Windows temp path **only in path arguments of the command line itself** — it does not rewrite strings inside a Node script. So whe
- [zeroshot 7.0.1 has no --profile flag: profiles are cluster configs via --config](learnings/zeroshot-7-0-1-has-no-profile-flag.md) — ADR-0019/0021 speak of named zeroshot profiles, but `zeroshot run --help` (7.0.1) has no `--profile`. A profile is a *cluster config*, selected with `--config <

### Preferences

- [Gauntlet acceptance: ≥9/10 with light mode default](preferences/gauntlet-acceptance-9-10-with-light-mode-default.md) — User sets gauntlet-loop completion bars explicitly (this redesign: done only at ≥9/10 against Midday reference screenshots). App must include a light/dark toggl
- [Stack preferences live at E:\stack-preferences-smb.md](preferences/stack-preferences-live-at-e-stack-preferences-smb.md) — The user maintains canonical stack preferences in `E:\stack-preferences-smb.md`, to be applied "where applicable" to any rebuild. Key deltas vs chief: Impeccabl
<!-- wiki-nav:end -->

An [OKF](https://github.com/earendil-works/okf) bundle documenting this project.

- [Overview](./overview.md) — What this project contains and its structure
- [File tree](./architecture/file-tree.md) — Complete project file listing
- [Glossary](./glossary.md) — Key terms for this project
- [Pages](./pages/) — Concepts, entities, and artifacts of this project
