---
okf_version: "0.2"
---

# Project Knowledge Wiki

<!-- wiki-nav:start -->
## Navigation map

Auto-generated detailed index of every docs/wiki/ concept — the map the LLM uses to locate information. 52 concept(s). Regenerated on init and on wiki_mark_synced. Generated 2026-12-03T21:10:03.774Z.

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
- [Monster Work MVP monorepo](pages/entities/monster-work-mvp-monorepo.md) — New project structure: `site/` (Doorway marketing site), `app/` (SvelteKit app on loopback port 5190, home dir `~/.monster.work`). Core loop is intake → zerosho
- [pi in-process runtime (src/lib/server/pi.ts)](pages/entities/pi-in-process-runtime-src-lib-server-pi-ts.md) — Follows the Jantje pattern doc: `createAgentSession`, app-owned `agentDir` at `~/.monster.work/pi-agent` (auth/models/settings copied from `~/.pi/agent`), `Mode
- [Zeroshot profile configs (src/lib/server/profiles/)](pages/entities/zeroshot-profile-configs-src-lib-server-profiles.md) — Three standalone zeroshot cluster configs bundled with the app — bugfix (debug-workflow), feature (worker-validator), chore (single-worker) — copies of zeroshot 7.0.1's base templates with task_type defaulted, so --config works without zeroshot's conductor.
- [Zeroshot run launcher (src/lib/server/zeroshot.ts)](pages/entities/zeroshot-run-launcher-src-lib-server-zeroshot-ts.md) — The zeroshot execution core — buildZeroshotArgs (file-based input, --no-isolation, pi provider, receipt, profile precedence), writeBundledProfile, profileConfigArg, live-run registry with kill-by-recorded-pid, and the receipt parser bridging runs to the ledger.
- [Page Templates](pages/TEMPLATES.md) — Reference templates for Concept, Entity, and Artifact pages. Follow these when using wiki_note_page.

### Decisions

- [Archetype profiles ship as standalone zeroshot cluster configs](decisions/archetype-profiles-standalone-zeroshot-configs.md) — app/src/lib/server/profiles/{bugfix,feature,chore}.json are copies of zeroshot 7.0.1's base templates (single-worker / worker-validator / debug-workflow, MIT) with task_type defaulted; buildZeroshotArgs resolves authored $MONSTER_WORK_HOME/profiles/<name>.json → bundled → bare name; default passes no flag.
- [Chat-first homepage: pi conductor with five ledger tools and action chips](decisions/chat-first-homepage-pi-conductor-action-chips.md) — Built 2026-12-03: the monster.work homepage (`/`) is now a **chat-first conductor** — a persistent pi session embedded in-process (ADR-0020 pattern) with exactl
- [Chief parity is the bar for monster.work; 'thin manager' reinterpreted](decisions/chief-parity-is-the-bar-for-monster-work.md) — ADR-0018 planned a full product port from chief to monster.work, but the Q5 'thin manager' phrasing was misread as license to drop core features. It actually me
- [In-process pi embed (Jantje pattern) for backend intelligence](decisions/in-process-pi-embed-jantje-pattern.md) — ADR-0020 — Per user directive, the backend embeds pi in-process rather than as an external service, following the Jantje pattern from E:\.dev-patterns\pi-dev-in-process-ag
- [Launch-from-web via monster:// protocol handler](decisions/launch-from-web-via-monster-protocol-handler.md) — The monster:// URL protocol (one-time `npm run install-launcher`) lets the Doorway's Launch button start the local app: probe /healthz, start the server detached if down, open the browser.
- [Monorepo hosts monster.work as the product home (site/ + app/)](decisions/monorepo-monster-work-site-app.md) — The monorepo splits into `site/` (Doorway) and `app/` — a complete rebuild of chief, renamed **monster.work**, per the user's stack preferences file (`E:\stack-
- [monster.work app core: zeroshot execution + in-process pi runtime, fresh start](decisions/monster-work-app-core-zeroshot-execution.md) — ADR-0019 — Refined during the grill-docs session (2026-12-03): the `app/` rebuild is a **fresh app with no history** — no migration of `~/.chief/data`. Its execution core 
- [Planned Railway wiring: Doorway at apex, App at app.monster.work](decisions/planned-railway-wiring-doorway-at-apex.md) — Domain plan: `monster.work` apex → Doorway (site service), `app.monster.work` → App service. Note the App surface will deploy as a page that loads but cannot re
- [System-check endpoint GET /api/capabilities](decisions/system-check-endpoint-get-api-capabilities.md) — The local server answers GET /api/capabilities with ten timeboxed pass/fail probes — node, platform, git, zeroshot CLI, pi credentials, pi CLI, ledger DB, APP_ORIGIN (the one expected false locally), pairing token, port — rendered as a System check card/strip in the SPA.
- [Zeroshot-native thin manager for monster.work webapp](decisions/zeroshot-native-thin-manager-for-monster-work.md) — ADR-0021 — Recommended (a): the webapp keeps intake → work item → linked zeroshot run id and launches runs via named zeroshot profiles; feed and approvals are zeroshot eve

### Rules

- [Never import types from transitive deps; use SDK re-exports](rules/never-import-types-from-transitive-deps.md) — `@earendil-works/pi-ai` is only hoisted transitively, so importing `JsonValue` from it is fragile. Prefer types re-exported by the direct dependency (`pi-coding
- [Never rebuild under a live adapter-node server — stop, build, start](rules/never-rebuild-under-live-adapter-node-server.md) — SvelteKit hashes every chunk with a per-build seed; the server lazy-imports route chunks from build/ and Node's ESM loader caches failed resolutions — building under a live server leaves unvisited routes 500-ing (ERR_MODULE_NOT_FOUND) even after the files come back.
- [Railway app service serves static SPA only, never the API](rules/railway-app-service-serves-static-spa-only.md) — The Host-header gate in the API server intentionally 421s any non-loopback Host (fail-closed local server). Therefore any public deploy (e.g. Railway `app` serv
- [Shared zod-issue formatter: import describeZodIssues from $lib/server/validation, never re-implement](rules/shared-zod-issue-formatter-describezodissues.md) — 400 error strings from zod safeParse failures must come from describeZodIssues in $lib/server/validation — never a local copy of the formatter.
- [Stop endpoint required to kill runaway pi turns](rules/stop-endpoint-required-to-kill-runaway-pi-turns.md) — When integrating long-running agent turns, always expose an explicit stop/kill endpoint — it is the only reliable way to terminate a runaway turn. Evidence: pha

### Learnings

- [ADR-0022 parked the protocol handler, now un-parked](learnings/adr-0022-parked-the-protocol-handler-now-un-parked.md) — ADR-0022 previously parked the custom protocol handler decision; it was un-parked to record the `monster://` launcher approach. Check ADR-0022 before touching l
- [ADR numbering for chief/new-project chain](learnings/adr-numbering-for-chief-new-project-chain.md) — FINAL mapping for the monster.work chain: ADR-0019 zeroshot core, ADR-0020 in-process pi embed, ADR-0021 zeroshot-native thin manager + named profiles
- [CapabilityReport/CapabilitiesInfo type-name drift](learnings/capabilityreport-capabilitiesinfo-type-name-drift.md) — Found 2026-12-03 while syncing the wiki to the capabilities feature: `app/src/lib/types.ts` exports the system-check payload type as `CapabilitiesInfo`, but eve
- [chief_check resurrects chief, re-runs stale items](learnings/chief-check-resurrects-chief-re-runs-stale-items.md) — Calling chief_check (or later, harness hooks with no call at all) can start E:\plugins.monster\chief\bin\serve.mjs via WMI on port 5191; its processor re-runs already-completed Stage items as zeroshot runs on the repo. Stop only via lock.json pid + taskkill /PID.
- [Chief process died silently for an hour; server availability cannot rely on manual starts](learnings/chief-process-died-silently-for-an-hour.md) — A real incident: the chief process died silently and the DB was dead for an hour before anyone noticed. Any remote-control surface (monster.work) must not assum
- [Chief SPA build provenance has no natural source in the monorepo](learnings/chief-spa-build-provenance-has-no-natural-source.md) — Chief (E:/plugins.monster/chief) is not on GitHub, but the monorepo's `apps/app` must serve its adapter-static SPA build. Three options exist: (a) manual sync r
- [Chief vs zeroshot domain gap](learnings/chief-vs-zeroshot-domain-gap.md) — Zeroshot natively provides JSON graph profiles, per-run records, verdicts, human approvals, and Active Memory, but has no counterpart to chief's archetypes, ver
- [ego-browser notes for monster.work E2E](learnings/ego-browser-notes-for-monster-work-e2e.md) — Working notes for driving monster.work E2E through ego-browser (Stage D, 2026-12-03):
- [GoDaddy parking auto-restores the apex A record](learnings/godaddy-parking-auto-restores-the-apex-a-record.md) — When preparing the monster.work apex for Railway, clearing the parked `A @` record wasn't enough — GoDaddy automatically restored its parking `A @` record. The
- [Grill session settled six chief ADRs (0017–0022)](learnings/grill-session-settled-six-chief-adrs-0017-0022.md) — The grill-with-docs session produced settled ADRs 0017–0022 covering: pairing token auth, fresh rebuild as monorepo, zeroshot core, in-process pi, thin manager,
- [home-tools hit the app's singleton DB by design](learnings/home-tools-hit-the-app-s-singleton-db-by-design.md) — Tests for pi tools (`home-tools.ts`) can't use `freshDb()` — the tools operate on the real app's singleton DB, so test them against the real temp home, not an i
- [Hydra pattern README.md is missing on disk — recoverable from the Recycle Bin](learnings/hydra-pattern-readme-md-is-missing-on-disk.md) — The authoritative pattern document `E:\.dev-patterns\pi-dev-in-process-agent-runtime\README.md` does NOT exist on disk (only `index.md` and the rendered `index.
- [monster.work repo & Railway project are empty shells; domain parked at GoDaddy](learnings/monster-work-repo-railway-project-are-empty.md) — `monstrous-dev/monster.work` on GitHub and the existing `monster.work` Railway project both exist but contain nothing. The domain `monster.work` is owned and pa
- [node-adapter build tail can show stale/interleaved output](learnings/node-adapter-build-tail-can-show-stale.md) — Tailing a long build can catch interleaved or stale lines that look like crashes; the adapter-node build actually passes clean (`✓ built in 4.58s`, `✔ done`). T
- [Origin header breaks CSRF check on same-origin POSTs](learnings/origin-header-breaks-csrf-check.md) — Browsers send an `Origin` header even on same-origin POSTs, so the app's CSRF/origin check was rejecting every local form submit with 403. The check must allow
- [Pairing token seam for local vs hosted build](learnings/pairing-token-seam-for-local-vs-hosted-build.md) — The MVP uses an in-process pi with a token seam so the local loopback architecture can later be hardened/swapped against a hosted build without redesign. Deploy
- [pi SDK 1.8.0 deltas vs the Hydra pattern (1.6.1) that shaped monster.work's bridge](learnings/pi-sdk-1-8-0-deltas-vs-the-hydra-pattern-1-6-1.md) — Pinned `@earendil-works/pi-coding-agent` 1.8.0 for monster.work (`app/src/lib/server/pi.ts` + `chat.ts`). What differs from the 1.6.1 pattern and what it forced
- [pi SDK custom tools: noTools 'builtin' not 'all', defineTool generics, tool events](learnings/pi-sdk-custom-tools-notools-builtin-not-all.md) — Empirically confirmed on pi-coding-agent 1.8.0 while building the monster.work conductor (2026-12-03):
- [Railway deploys need an explicit target port on custom domains](learnings/railway-deploys-need-an-explicit-target-port.md) — After a successful Railway deployment, custom domains 502'd because the router showed "Target port: -". Railways does not infer the listening port from the Dock
- [Safe markdown-lite renderer: placeholder collision gotcha](learnings/safe-markdown-lite-placeholder-collision.md) — When implementing inline formatting by swapping spans for placeholders then applying later passes (bold/italic/code), placeholder tokens like `*` can themselves
- [SSE stream tests need explicit lifecycle cleanup](learnings/sse-stream-tests-need-explicit-lifecycle-cleanup.md) — Test helpers like `collect()` that read a live SSE generator must always `return()`/close, or a module-level `listeners` Set leaks across tests and detached tur
- [SvelteKit resolve typing; pass base path instead](learnings/sveltekit-resolve-typing-pass-base-path-instead.md) — SvelteKit's `resolve` is a generic function that TS won't unify with `(p: string) => string`; cleanest fix is to design APIs to take the plain `base` string fro
- [Windows node resolves POSIX /tmp to cwd drive](learnings/windows-node-resolves-posix-tmp-to-cwd-drive.md) — Git Bash rewrites `/tmp` to a Windows temp path **only in path arguments of the command line itself** — it does not rewrite strings inside a Node script. So whe
- [zeroshot 7.0.1 has no --profile flag: profiles are cluster configs via --config](learnings/zeroshot-7-0-1-has-no-profile-flag.md) — ADR-0019/0021 speak of named zeroshot profiles, but `zeroshot run --help` (7.0.1) has no `--profile`. A profile is a *cluster config*, selected with `--config <

### Preferences

- [Stack preferences live at E:\stack-preferences-smb.md](preferences/stack-preferences-live-at-e-stack-preferences-smb.md) — The user maintains canonical stack preferences in `E:\stack-preferences-smb.md`, to be applied "where applicable" to any rebuild. Key deltas vs chief: Impeccabl
<!-- wiki-nav:end -->

An [OKF](https://github.com/earendil-works/okf) bundle documenting this project.

- [Overview](./overview.md) — What this project contains and its structure
- [File tree](./architecture/file-tree.md) — Complete project file listing
- [Glossary](./glossary.md) — Key terms for this project
- [Pages](./pages/) — Concepts, entities, and artifacts of this project
