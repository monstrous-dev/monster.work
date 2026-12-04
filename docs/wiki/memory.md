---
okf_version: "0.2"
---

<!-- wiki-memory:start -->
# Memory — the live contract

Auto-generated digest of the most recent conventions, decisions, rules and
development patterns, plus architecture and global patterns — newest first.
The actual files live in the wiki subfolders; follow the links (clickable in /wiki).
Regenerated on every wiki write and on wiki_mark_synced. Generated 2026-12-04T14:56:24.716Z.

## Recent Decisions

- [Pairing gate replaces window.prompt — the hosted SPA renders no ledger until its server accepts it](decisions/pairing-gate-replaces-window-prompt-the-hosted-spa-renders-n.md) — **Decision (gauntlet r4, J5 — accepted).** The hosted SPA (adapter-static) no longer prompts for the pairing token with `window.prompt` insi… (2026-12-04)
- [Adopt Midday design language, ported to Svelte (patterns only)](decisions/adopt-midday-design-language-ported-to-svelte.md) — Full visual replacement of the warm ivory/clay editorial palette with Midday's monochrome zinc language: primary `#18181b`, muted/border `#e… (2026-12-04)
- [Chat-first homepage: pi conductor with six ledger tools and action chips](decisions/chat-first-homepage-pi-conductor-action-chips.md) — Built 2026-12-03: the monster.work homepage (`/`) is now a **chat-first conductor** — a persistent pi session embedded in-process (ADR-0020 … (2026-12-04)
- [In-process pi embed (Jantje pattern) for backend intelligence](decisions/in-process-pi-embed-jantje-pattern.md) — ADR-0020 — Per user directive, the backend embeds pi in-process rather than as an external service, following the Jantje pattern from E:\.de… (2026-12-04)
- [Launch-from-web via monster:// protocol handler](decisions/launch-from-web-via-monster-protocol-handler.md) — The monster:// URL protocol (one-time `npm run install-launcher`) lets the Doorway's Launch button start the local app: probe /healthz, star… (2026-12-04)
- [System-check endpoint GET /api/capabilities](decisions/system-check-endpoint-get-api-capabilities.md) — The local server answers GET /api/capabilities with ten timeboxed pass/fail probes — node, platform, git, zeroshot CLI, pi credentials, pi C… (2026-12-04)
- [Archetype profiles ship as standalone zeroshot cluster configs](decisions/archetype-profiles-standalone-zeroshot-configs.md) — app/src/lib/server/profiles/{bugfix,feature,chore}.json are copies of zeroshot 7.0.1's base templates (single-worker / worker-validator / de… (2026-12-03)
- [Chief parity is the bar for monster.work; 'thin manager' reinterpreted](decisions/chief-parity-is-the-bar-for-monster-work.md) — ADR-0018 planned a full product port from chief to monster.work, but the Q5 'thin manager' phrasing was misread as license to drop core feat… (2026-12-03)
- [Zeroshot-native thin manager for monster.work webapp](decisions/zeroshot-native-thin-manager-for-monster-work.md) — ADR-0021 — Recommended (a): the webapp keeps intake → work item → linked zeroshot run id and launches runs via named zeroshot profiles; feed… (2026-12-03)
- [monster.work app core: zeroshot execution + in-process pi runtime, fresh start](decisions/monster-work-app-core-zeroshot-execution.md) — ADR-0019 — Refined during the grill-docs session (2026-12-03): the `app/` rebuild is a **fresh app with no history** — no migration of `~/.c… (2026-12-03)
- [Monorepo hosts monster.work as the product home (site/ + app/)](decisions/monorepo-monster-work-site-app.md) — The monorepo splits into `site/` (Doorway) and `app/` — a complete rebuild of chief, renamed **monster.work**, per the user's stack preferen… (2026-12-03)
- [Planned Railway wiring: Doorway at apex, App at app.monster.work](decisions/planned-railway-wiring-doorway-at-apex.md) — Domain plan: `monster.work` apex → Doorway (site service), `app.monster.work` → App service. Note the App surface will deploy as a page that… (2026-12-03)

## Active Rules

- [Node adapter last](rules/node-adapter-last.md) — When running multiple adapter builds, always run the **node adapter build last**, then restart the local server by PID only, so the served `… (2026-12-04)
- [Design-loop briefs carry pixel targets, and the builder proves them with a DOM measurement](rules/design-loop-briefs-carry-pixel-targets-and-the-builder-prove.md) — When briefing a builder in a design gauntlet, every spacing/hierarchy fix carries **measured numbers** (before → target), not adjectives. (2026-12-04)
- [Perception audits need a different loop than visual-language audits](rules/perception-audits-need-a-different-loop-than-visual-language.md) — A visual-language loop (e.g., judging against Midday tokens) makes the *tokens* right but cannot see *perception* problems — grouping, focus… (2026-12-04)
- [Vision via the dedicated vision agent; verify after worker stream death](rules/vision-via-the-dedicated-vision-agent-verify.md) — For vision/pixel-judging needs, use the vision agent at `C:\Users\PTW\.pi\agent\agents\vision-agent.md` (its model `zai/glm-5.3-flash` saw a… (2026-12-04)
- [Repeat nginx security headers in every location that sets add_header](rules/repeat-nginx-security-headers-in-every-location.md) — nginx inherits the server block's `add_header` directives into a location **only when that location declares no `add_header` of its own**. A… (2026-12-03)
- [Never rebuild under a live adapter-node server — stop, build, start](rules/never-rebuild-under-live-adapter-node-server.md) — SvelteKit hashes every chunk with a per-build seed; the server lazy-imports route chunks from build/ and Node's ESM loader caches failed res… (2026-12-03)
- [Shared zod-issue formatter: import describeZodIssues from $lib/server/validation, never re-implement](rules/shared-zod-issue-formatter-describezodissues.md) — 400 error strings from zod safeParse failures must come from describeZodIssues in $lib/server/validation — never a local copy of the formatt… (2026-12-03)
- [Never import types from transitive deps; use SDK re-exports](rules/never-import-types-from-transitive-deps.md) — `@earendil-works/pi-ai` is only hoisted transitively, so importing `JsonValue` from it is fragile. Prefer types re-exported by the direct de… (2026-12-03)
- [Railway app service serves static SPA only, never the API](rules/railway-app-service-serves-static-spa-only.md) — The Host-header gate in the API server intentionally 421s any non-loopback Host (fail-closed local server). Therefore any public deploy (e.g… (2026-12-03)
- [Stop endpoint required to kill runaway pi turns](rules/stop-endpoint-required-to-kill-runaway-pi-turns.md) — When integrating long-running agent turns, always expose an explicit stop/kill endpoint — it is the only reliable way to terminate a runaway… (2026-12-03)

## Preferences & Conventions

- [Rename site CTA to "Launch the app" pointing at app.monster.work](preferences/rename-site-cta-to-launch-the-app-pointing-at-app-monster-wo.md) — The user wants the monster.work launch CTA relabeled to **"Launch the app"** and to open `https://app.monster.work`. Also remove the "contin… (2026-12-04)
- [Gauntlet acceptance: ≥9/10 with light mode default](preferences/gauntlet-acceptance-9-10-with-light-mode-default.md) — User sets gauntlet-loop completion bars explicitly (this redesign: done only at ≥9/10 against Midday reference screenshots). App must includ… (2026-12-04)
- [Stack preferences live at E:\stack-preferences-smb.md](preferences/stack-preferences-live-at-e-stack-preferences-smb.md) — The user maintains canonical stack preferences in `E:\stack-preferences-smb.md`, to be applied "where applicable" to any rebuild. Key deltas… (2026-12-03)

## Recent Learnings — development patterns

- [SvelteKit SPA boot gotchas: replaceState throws during first mount and the router blurs focus on every commit](learnings/sveltekit-spa-boot-gotchas-replacestate-throws-during-first-.md) — Found in monster.work while wiring the one-click pairing handoff (gauntlet r5, `app/src/routes/+layout.svelte`, `app/src/lib/client/pair.ts`… (2026-12-04)
- [Railway deploys must be manually re-run after local builds land](learnings/railway-deploys-must-be-manually-re-run-after-local-builds-l.md) — app.monster.work was serving a pre-restyle build because the Railway deploy was never re-run after the Midday restyle — committing does not … (2026-12-04)
- [Static build overwrites app/build used by local node server](learnings/static-build-overwrites-app-build-used-by-local-node-server.md) — Running the static build writes to `app/build/` — the same directory the local node server (`node.exe scripts/start.mjs`) serves from. Build… (2026-12-04)
- [import.meta.env.PUBLIC_* is never baked in SvelteKit — the hosted SPA's API origin was always empty](learnings/import-meta-env-public-is-never-baked-in-sveltekit-the-hoste.md) — **What happened (gauntlet r4, 2026-12-04).** `app/src/lib/client/api.ts` read the hosted SPA's API origin from `import.meta.env.PUBLIC_API_O… (2026-12-04)
- [ADR-0022 parked the protocol handler, now un-parked](learnings/adr-0022-parked-the-protocol-handler-now-un-parked.md) — ADR-0022 previously parked the custom protocol handler decision; it was un-parked to record the `monster://` launcher approach. Check ADR-00… (2026-12-04)
- [home-tools hit the app's singleton DB by design](learnings/home-tools-hit-the-app-s-singleton-db-by-design.md) — Tests for pi tools (`home-tools.ts`) can't use `freshDb()` — the tools operate on the real app's singleton DB, so test them against the real… (2026-12-04)
- [Origin header breaks CSRF check on same-origin POSTs](learnings/origin-header-breaks-csrf-check.md) — Browsers send an `Origin` header even on same-origin POSTs, so the app's CSRF/origin check was rejecting every local form submit with 403. T… (2026-12-04)
- [SvelteKit resolve typing; pass base path instead](learnings/sveltekit-resolve-typing-pass-base-path-instead.md) — SvelteKit's `resolve` is a generic function that TS won't unify with `(p: string) => string`; cleanest fix is to design APIs to take the pla… (2026-12-04)
- [A deadline must resolve before its synchronous kill — and its test should own the clock](learnings/a-deadline-must-resolve-before-its-synchronous-kill-and-its-.md) — The flake (2026-12-04)
- [Chief intake filed for tracking delegates the task to a zeroshot cluster — a second writer on the same files](learnings/chief-intake-filed-for-tracking-delegates-the-task-to-a-zero.md) — What happened (2026-12-04, gauntlet r3 builder) (2026-12-04)
- [UI scale mismatches measured, not eyeballed](learnings/ui-scale-mismatches-measured-not-eyeballed.md) — The visual-hierarchy complaints were quantified in the live DOM: home transcript uses uniform 8px block gaps with headings at body size/weig… (2026-12-04)
- [Hosted SPA fakes a working ledger when unpaired](learnings/hosted-spa-fakes-a-working-ledger-when-unpaired.md) — When unpaired, the hosted SPA (app.monster.work) renders a fake empty ledger — "A clean ledger. Nothing filed yet.", dead action chips, perp… (2026-12-04)
- [CapabilityReport/CapabilitiesInfo type-name drift](learnings/capabilityreport-capabilitiesinfo-type-name-drift.md) — Found 2026-12-03 while syncing the wiki to the capabilities feature: `app/src/lib/types.ts` exports the system-check payload type as `Capabi… (2026-12-04)
- [dotenv loads from cwd, not project root](learnings/dotenv-loads-from-cwd-not-project-root.md) — The local server runs from `app/` via `scripts/start.mjs`, and `dotenv/config` resolves `.env` relative to the **current working directory**… (2026-12-04)
- [SSE stream tests need explicit lifecycle cleanup](learnings/sse-stream-tests-need-explicit-lifecycle-cleanup.md) — Test helpers like `collect()` that read a live SSE generator must always `return()`/close, or a module-level `listeners` Set leaks across te… (2026-12-04)
- [Gate bypass: Execute card offers 'Run with zeroshot' while classification pending](learnings/gate-bypass-execute-card-offers-run-with-zeroshot-while-clas.md) — The item page's Execute card presents a 'Run with zeroshot' primary action even when the item's classification is still pending, creating a … (2026-12-04)
- [Dev server fixed on port 5190 with strictPort](learnings/dev-server-fixed-on-port-5190-with-strictport.md) — `npm run dev` in `app/` runs Vite at `127.0.0.1:5190` with `strictPort: true` (vite.config.ts) — it will never drift to another port. Since … (2026-12-04)
- [A 9/9 visual language can score 7/18 on Gestalt: perception ≠ styling](learnings/a-9-9-visual-language-can-score-7-18-on-gestalt.md) — Two gauntlet loops on the same app taught two different lessons. The **Midday loop** (20 rounds) scored *visual language* against a referenc… (2026-12-04)
- [GitHub push blocked: identities outside monstrous-dev org](learnings/github-push-blocked-identities-outside-monstrous.md) — Both signed-in GitHub identities (`creatuluw`, `hoipippeloi`) are outside the `monstrous-dev` org with read-only access to `monstrous-dev/mo… (2026-12-04)
- [Railway app service is static-only by design](learnings/railway-app-service-is-static-only-by-design.md) — The Railway `app` service serves static files via nginx and takes **no app vars** — the API deliberately never leaves loopback (`127.0.0.1:5… (2026-12-04)

## Architecture

- [File tree](architecture/file-tree.md) — Complete project file listing with per-file descriptions. (2026-12-04)

## Global Patterns

- [The dev's five jobs-to-be-done (J1–J5)](pages/concepts/the-dev-s-five-jobs-to-be-done-j1-j5.md) — The conductor app's UX bar is defined as five concrete dev jobs derived from the codebase's own surface (five surfaces, light + dark, plus t… (2026-12-04)

<!-- wiki-memory:end -->
