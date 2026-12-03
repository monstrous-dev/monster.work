---
okf_version: "0.2"
---

<!-- wiki-memory:start -->
# Memory — the live contract

Auto-generated digest of the most recent conventions, decisions, rules and
development patterns, plus architecture and global patterns — newest first.
The actual files live in the wiki subfolders; follow the links (clickable in /wiki).
Regenerated on every wiki write and on wiki_mark_synced. Generated 2026-12-03T17:48:51.088Z.

## Recent Decisions

- [Launch-from-web via monster:// protocol handler](decisions/launch-from-web-via-monster-protocol-handler.md) — The monster:// URL protocol (one-time `npm run install-launcher`) lets the Doorway's Launch button start the local app: probe /healthz, star… (2026-12-03)
- [System-check endpoint GET /api/capabilities](decisions/system-check-endpoint-get-api-capabilities.md) — The local server answers GET /api/capabilities with timeboxed pass/fail probes (node, git, zeroshot CLI, pi auth, DB, APP_ORIGIN, token pres… (2026-12-03)
- [Zeroshot-native thin manager for monster.work webapp](decisions/zeroshot-native-thin-manager-for-monster-work.md) — ADR-0021 — Recommended (a): the webapp keeps intake → work item → linked zeroshot run id and launches runs via named zeroshot profiles; feed… (2026-12-03)
- [In-process pi embed (Jantje pattern) for backend intelligence](decisions/in-process-pi-embed-jantje-pattern.md) — ADR-0020 — Per user directive, the backend embeds pi in-process rather than as an external service, following the Jantje pattern from E:\.de… (2026-12-03)
- [monster.work app core: zeroshot execution + in-process pi runtime, fresh start](decisions/monster-work-app-core-zeroshot-execution.md) — ADR-0019 — Refined during the grill-docs session (2026-12-03): the `app/` rebuild is a **fresh app with no history** — no migration of `~/.c… (2026-12-03)
- [Monorepo hosts monster.work as the product home (site/ + app/)](decisions/monorepo-monster-work-site-app.md) — The monorepo splits into `site/` (Doorway) and `app/` — a complete rebuild of chief, renamed **monster.work**, per the user's stack preferen… (2026-12-03)
- [Planned Railway wiring: Doorway at apex, App at app.monster.work](decisions/planned-railway-wiring-doorway-at-apex.md) — Domain plan: `monster.work` apex → Doorway (site service), `app.monster.work` → App service. Note the App surface will deploy as a page that… (2026-12-03)

## Active Rules

- [Railway app service serves static SPA only, never the API](rules/railway-app-service-serves-static-spa-only.md) — The Host-header gate in the API server intentionally 421s any non-loopback Host (fail-closed local server). Therefore any public deploy (e.g… (2026-12-03)
- [Shared zod-issue formatter: import describeZodIssues from $lib/server/validation, never re-implement](rules/shared-zod-issue-formatter-describezodissues.md) — 400 error strings from zod safeParse failures must come from describeZodIssues in $lib/server/validation — never a local copy of the formatt… (2026-12-03)
- [Stop endpoint required to kill runaway pi turns](rules/stop-endpoint-required-to-kill-runaway-pi-turns.md) — When integrating long-running agent turns, always expose an explicit stop/kill endpoint — it is the only reliable way to terminate a runaway… (2026-12-03)

## Preferences & Conventions

- [Stack preferences live at E:\stack-preferences-smb.md](preferences/stack-preferences-live-at-e-stack-preferences-smb.md) — The user maintains canonical stack preferences in `E:\stack-preferences-smb.md`, to be applied "where applicable" to any rebuild. Key deltas… (2026-12-03)

## Recent Learnings — development patterns

- [CapabilityReport/CapabilitiesInfo type-name drift](learnings/capabilityreport-capabilitiesinfo-type-name-drift.md) — Found 2026-12-03 while syncing the wiki to the capabilities feature: `app/src/lib/types.ts` exports the system-check payload type as `Capabi… (2026-12-03)
- [ADR-0022 parked the protocol handler, now un-parked](learnings/adr-0022-parked-the-protocol-handler-now-un-parked.md) — ADR-0022 previously parked the custom protocol handler decision; it was un-parked to record the `monster://` launcher approach. Check ADR-00… (2026-12-03)
- [GoDaddy parking auto-restores the apex A record](learnings/godaddy-parking-auto-restores-the-apex-a-record.md) — When preparing the monster.work apex for Railway, clearing the parked `A @` record wasn't enough — GoDaddy automatically restored its parkin… (2026-12-03)
- [Railway deploys need an explicit target port on custom domains](learnings/railway-deploys-need-an-explicit-target-port.md) — After a successful Railway deployment, custom domains 502'd because the router showed "Target port: -". Railways does not infer the listenin… (2026-12-03)
- [node-adapter build tail can show stale/interleaved output](learnings/node-adapter-build-tail-can-show-stale.md) — Tailing a long build can catch interleaved or stale lines that look like crashes; the adapter-node build actually passes clean (`✓ built in … (2026-12-03)
- [Origin header breaks CSRF check on same-origin POSTs](learnings/origin-header-breaks-csrf-check.md) — Browsers send an `Origin` header even on same-origin POSTs, so the app's CSRF/origin check was rejecting every local form submit with 403. T… (2026-12-03)
- [Hydra pattern README.md is missing on disk — recoverable from the Recycle Bin](learnings/hydra-pattern-readme-md-is-missing-on-disk.md) — The authoritative pattern document `E:\.dev-patterns\pi-dev-in-process-agent-runtime\README.md` does NOT exist on disk (only `index.md` and … (2026-12-03)
- [pi SDK 1.8.0 deltas vs the Hydra pattern (1.6.1) that shaped monster.work's bridge](learnings/pi-sdk-1-8-0-deltas-vs-the-hydra-pattern-1-6-1.md) — Pinned `@earendil-works/pi-coding-agent` 1.8.0 for monster.work (`app/src/lib/server/pi.ts` + `chat.ts`). What differs from the 1.6.1 patter… (2026-12-03)
- [zeroshot 7.0.1 has no --profile flag: profiles are cluster configs via --config](learnings/zeroshot-7-0-1-has-no-profile-flag.md) — ADR-0019/0021 speak of named zeroshot profiles, but `zeroshot run --help` (7.0.1) has no `--profile`. A profile is a *cluster config*, selec… (2026-12-03)
- [Pairing token seam for local vs hosted build](learnings/pairing-token-seam-for-local-vs-hosted-build.md) — The MVP uses an in-process pi with a token seam so the local loopback architecture can later be hardened/swapped against a hosted build with… (2026-12-03)
- [Grill session settled six chief ADRs (0017–0022)](learnings/grill-session-settled-six-chief-adrs-0017-0022.md) — The grill-with-docs session produced settled ADRs 0017–0022 covering: pairing token auth, fresh rebuild as monorepo, zeroshot core, in-proce… (2026-12-03)
- [Chief process died silently for an hour; server availability cannot rely on manual starts](learnings/chief-process-died-silently-for-an-hour.md) — A real incident: the chief process died silently and the DB was dead for an hour before anyone noticed. Any remote-control surface (monster.… (2026-12-03)
- [Chief vs zeroshot domain gap](learnings/chief-vs-zeroshot-domain-gap.md) — Zeroshot natively provides JSON graph profiles, per-run records, verdicts, human approvals, and Active Memory, but has no counterpart to chi… (2026-12-03)
- [ADR numbering for chief/new-project chain](learnings/adr-numbering-for-chief-new-project-chain.md) — FINAL mapping for the monster.work chain: ADR-0019 zeroshot core, ADR-0020 in-process pi embed, ADR-0021 zeroshot-native thin manager + name… (2026-12-03)
- [Chief SPA build provenance has no natural source in the monorepo](learnings/chief-spa-build-provenance-has-no-natural-source.md) — Chief (E:/plugins.monster/chief) is not on GitHub, but the monorepo's `apps/app` must serve its adapter-static SPA build. Three options exis… (2026-12-03)
- [monster.work repo & Railway project are empty shells; domain parked at GoDaddy](learnings/monster-work-repo-railway-project-are-empty.md) — `monstrous-dev/monster.work` on GitHub and the existing `monster.work` Railway project both exist but contain nothing. The domain `monster.w… (2026-12-03)

## Architecture

- [File tree](architecture/file-tree.md) — Complete project file listing with per-file descriptions. (2026-12-03)

<!-- wiki-memory:end -->
