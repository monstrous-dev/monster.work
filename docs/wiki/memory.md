---
okf_version: "0.2"
---

<!-- wiki-memory:start -->
# Memory — the live contract

Auto-generated digest of the most recent conventions, decisions, rules and
development patterns, plus architecture and global patterns — newest first.
The actual files live in the wiki subfolders; follow the links (clickable in /wiki).
Regenerated on every wiki write and on wiki_mark_synced. Generated 2026-12-03T22:23:29.072Z.

## Recent Decisions

- [Adopt Midday design language, ported to Svelte (patterns only)](decisions/adopt-midday-design-language-ported-to-svelte-patterns-only.md) — Full visual replacement of the warm ivory/clay editorial palette with Midday's monochrome zinc language: primary `#18181b`, muted/border `#e… (2026-12-03)
- [Archetype profiles ship as standalone zeroshot cluster configs](decisions/archetype-profiles-standalone-zeroshot-configs.md) — app/src/lib/server/profiles/{bugfix,feature,chore}.json are copies of zeroshot 7.0.1's base templates (single-worker / worker-validator / de… (2026-12-03)
- [System-check endpoint GET /api/capabilities](decisions/system-check-endpoint-get-api-capabilities.md) — The local server answers GET /api/capabilities with ten timeboxed pass/fail probes — node, platform, git, zeroshot CLI, pi credentials, pi C… (2026-12-03)
- [Chief parity is the bar for monster.work; 'thin manager' reinterpreted](decisions/chief-parity-is-the-bar-for-monster-work.md) — ADR-0018 planned a full product port from chief to monster.work, but the Q5 'thin manager' phrasing was misread as license to drop core feat… (2026-12-03)
- [Chat-first homepage: pi conductor with five ledger tools and action chips](decisions/chat-first-homepage-pi-conductor-action-chips.md) — Built 2026-12-03: the monster.work homepage (`/`) is now a **chat-first conductor** — a persistent pi session embedded in-process (ADR-0020 … (2026-12-03)
- [Launch-from-web via monster:// protocol handler](decisions/launch-from-web-via-monster-protocol-handler.md) — The monster:// URL protocol (one-time `npm run install-launcher`) lets the Doorway's Launch button start the local app: probe /healthz, star… (2026-12-03)
- [Zeroshot-native thin manager for monster.work webapp](decisions/zeroshot-native-thin-manager-for-monster-work.md) — ADR-0021 — Recommended (a): the webapp keeps intake → work item → linked zeroshot run id and launches runs via named zeroshot profiles; feed… (2026-12-03)
- [In-process pi embed (Jantje pattern) for backend intelligence](decisions/in-process-pi-embed-jantje-pattern.md) — ADR-0020 — Per user directive, the backend embeds pi in-process rather than as an external service, following the Jantje pattern from E:\.de… (2026-12-03)
- [monster.work app core: zeroshot execution + in-process pi runtime, fresh start](decisions/monster-work-app-core-zeroshot-execution.md) — ADR-0019 — Refined during the grill-docs session (2026-12-03): the `app/` rebuild is a **fresh app with no history** — no migration of `~/.c… (2026-12-03)
- [Monorepo hosts monster.work as the product home (site/ + app/)](decisions/monorepo-monster-work-site-app.md) — The monorepo splits into `site/` (Doorway) and `app/` — a complete rebuild of chief, renamed **monster.work**, per the user's stack preferen… (2026-12-03)
- [Planned Railway wiring: Doorway at apex, App at app.monster.work](decisions/planned-railway-wiring-doorway-at-apex.md) — Domain plan: `monster.work` apex → Doorway (site service), `app.monster.work` → App service. Note the App surface will deploy as a page that… (2026-12-03)

## Active Rules

- [Repeat nginx security headers in every location that sets add_header](rules/repeat-nginx-security-headers-in-every-location-that-sets-ad.md) — nginx inherits the server block's `add_header` directives into a location **only when that location declares no `add_header` of its own**. A… (2026-12-03)
- [Never rebuild under a live adapter-node server — stop, build, start](rules/never-rebuild-under-live-adapter-node-server.md) — SvelteKit hashes every chunk with a per-build seed; the server lazy-imports route chunks from build/ and Node's ESM loader caches failed res… (2026-12-03)
- [Shared zod-issue formatter: import describeZodIssues from $lib/server/validation, never re-implement](rules/shared-zod-issue-formatter-describezodissues.md) — 400 error strings from zod safeParse failures must come from describeZodIssues in $lib/server/validation — never a local copy of the formatt… (2026-12-03)
- [Never import types from transitive deps; use SDK re-exports](rules/never-import-types-from-transitive-deps.md) — `@earendil-works/pi-ai` is only hoisted transitively, so importing `JsonValue` from it is fragile. Prefer types re-exported by the direct de… (2026-12-03)
- [Railway app service serves static SPA only, never the API](rules/railway-app-service-serves-static-spa-only.md) — The Host-header gate in the API server intentionally 421s any non-loopback Host (fail-closed local server). Therefore any public deploy (e.g… (2026-12-03)
- [Stop endpoint required to kill runaway pi turns](rules/stop-endpoint-required-to-kill-runaway-pi-turns.md) — When integrating long-running agent turns, always expose an explicit stop/kill endpoint — it is the only reliable way to terminate a runaway… (2026-12-03)

## Preferences & Conventions

- [Stack preferences live at E:\stack-preferences-smb.md](preferences/stack-preferences-live-at-e-stack-preferences-smb.md) — The user maintains canonical stack preferences in `E:\stack-preferences-smb.md`, to be applied "where applicable" to any rebuild. Key deltas… (2026-12-03)

## Recent Learnings — development patterns

- [Midday gauntlet: the fetchable bar and the round-1 verdict](learnings/midday-gauntlet-the-fetchable-bar-and-the-round-1-verdict.md) — Gauntlet loop on the Midday restyle (2026-12-03). **Bar (fetchable):** Midday's live marketing site at 1440×900 (`C:/Users/PTW/ego/midday-ba… (2026-12-03)
- [monster.work intake auto-runs a zeroshot cluster on the filing session's own tree](learnings/monster-work-intake-auto-runs-a-zeroshot-cluster-on-the-fili.md) — Filing a work item at `POST http://127.0.0.1:5190/api/intake` (the chief-first gate) is not just tracking: monster.work's background process… (2026-12-03)
- [Chief auto-resurrection re-dispatches stale items destructively](learnings/chief-auto-resurrection-re-dispatches-stale-items-destructiv.md) — The `chief_check` tool auto-starts chief, and chief's own processor re-dispatched already-done items as zeroshot runs against `E:/monster.wo… (2026-12-03)
- [ego-browser notes for monster.work E2E](learnings/ego-browser-notes-for-monster-work-e2e.md) — Working notes for driving monster.work E2E through ego-browser (Stage D, 2026-12-03): (2026-12-03)
- [chief_check resurrects chief, re-runs stale items](learnings/chief-check-resurrects-chief-re-runs-stale-items.md) — Calling chief_check (or later, harness hooks with no call at all) can start E:\plugins.monster\chief\bin\serve.mjs via WMI on port 5191; its… (2026-12-03)
- [Windows node resolves POSIX /tmp to cwd drive](learnings/windows-node-resolves-posix-tmp-to-cwd-drive.md) — Git Bash rewrites `/tmp` to a Windows temp path **only in path arguments of the command line itself** — it does not rewrite strings inside a… (2026-12-03)
- [home-tools hit the app's singleton DB by design](learnings/home-tools-hit-the-app-s-singleton-db-by-design.md) — Tests for pi tools (`home-tools.ts`) can't use `freshDb()` — the tools operate on the real app's singleton DB, so test them against the real… (2026-12-03)
- [SvelteKit resolve typing; pass base path instead](learnings/sveltekit-resolve-typing-pass-base-path-instead.md) — SvelteKit's `resolve` is a generic function that TS won't unify with `(p: string) => string`; cleanest fix is to design APIs to take the pla… (2026-12-03)
- [SSE stream tests need explicit lifecycle cleanup](learnings/sse-stream-tests-need-explicit-lifecycle-cleanup.md) — Test helpers like `collect()` that read a live SSE generator must always `return()`/close, or a module-level `listeners` Set leaks across te… (2026-12-03)
- [Safe markdown-lite renderer: placeholder collision gotcha](learnings/safe-markdown-lite-placeholder-collision.md) — When implementing inline formatting by swapping spans for placeholders then applying later passes (bold/italic/code), placeholder tokens lik… (2026-12-03)
- [pi SDK custom tools: noTools 'builtin' not 'all', defineTool generics, tool events](learnings/pi-sdk-custom-tools-notools-builtin-not-all.md) — Empirically confirmed on pi-coding-agent 1.8.0 while building the monster.work conductor (2026-12-03): (2026-12-03)
- [CapabilityReport/CapabilitiesInfo type-name drift](learnings/capabilityreport-capabilitiesinfo-type-name-drift.md) — Found 2026-12-03 while syncing the wiki to the capabilities feature: `app/src/lib/types.ts` exports the system-check payload type as `Capabi… (2026-12-03)
- [ADR-0022 parked the protocol handler, now un-parked](learnings/adr-0022-parked-the-protocol-handler-now-un-parked.md) — ADR-0022 previously parked the custom protocol handler decision; it was un-parked to record the `monster://` launcher approach. Check ADR-00… (2026-12-03)
- [GoDaddy parking auto-restores the apex A record](learnings/godaddy-parking-auto-restores-the-apex-a-record.md) — When preparing the monster.work apex for Railway, clearing the parked `A @` record wasn't enough — GoDaddy automatically restored its parkin… (2026-12-03)
- [Railway deploys need an explicit target port on custom domains](learnings/railway-deploys-need-an-explicit-target-port.md) — After a successful Railway deployment, custom domains 502'd because the router showed "Target port: -". Railways does not infer the listenin… (2026-12-03)
- [node-adapter build tail can show stale/interleaved output](learnings/node-adapter-build-tail-can-show-stale.md) — Tailing a long build can catch interleaved or stale lines that look like crashes; the adapter-node build actually passes clean (`✓ built in … (2026-12-03)
- [Origin header breaks CSRF check on same-origin POSTs](learnings/origin-header-breaks-csrf-check.md) — Browsers send an `Origin` header even on same-origin POSTs, so the app's CSRF/origin check was rejecting every local form submit with 403. T… (2026-12-03)
- [Hydra pattern README.md is missing on disk — recoverable from the Recycle Bin](learnings/hydra-pattern-readme-md-is-missing-on-disk.md) — The authoritative pattern document `E:\.dev-patterns\pi-dev-in-process-agent-runtime\README.md` does NOT exist on disk (only `index.md` and … (2026-12-03)
- [pi SDK 1.8.0 deltas vs the Hydra pattern (1.6.1) that shaped monster.work's bridge](learnings/pi-sdk-1-8-0-deltas-vs-the-hydra-pattern-1-6-1.md) — Pinned `@earendil-works/pi-coding-agent` 1.8.0 for monster.work (`app/src/lib/server/pi.ts` + `chat.ts`). What differs from the 1.6.1 patter… (2026-12-03)
- [zeroshot 7.0.1 has no --profile flag: profiles are cluster configs via --config](learnings/zeroshot-7-0-1-has-no-profile-flag.md) — ADR-0019/0021 speak of named zeroshot profiles, but `zeroshot run --help` (7.0.1) has no `--profile`. A profile is a *cluster config*, selec… (2026-12-03)

## Architecture

- [File tree](architecture/file-tree.md) — Complete project file listing with per-file descriptions. (2026-12-03)

<!-- wiki-memory:end -->
