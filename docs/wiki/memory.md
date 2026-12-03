---
okf_version: "0.2"
---

<!-- wiki-memory:start -->
# Memory — the live contract

Auto-generated digest of the most recent conventions, decisions, rules and
development patterns, plus architecture and global patterns — newest first.
The actual files live in the wiki subfolders; follow the links (clickable in /wiki).
Regenerated on every wiki write and on wiki_mark_synced. Generated 2026-12-03T13:31:43.504Z.

## Recent Decisions

- [Zeroshot-native thin manager for monster.work webapp](decisions/zeroshot-native-thin-manager-for-monster-work-webapp.md) — Recommended (a): the webapp keeps intake → work item → linked zeroshot run id and launches runs via named zeroshot profiles; feed and approv… (2026-12-03)
- [In-process pi embed (Jantje pattern) for backend intelligence](decisions/in-process-pi-embed-jantje-pattern-for-backend-intelligence.md) — Per user directive, the backend embeds pi in-process rather than as an external service, following the Jantje pattern from E:\.dev-patterns\… (2026-12-03)
- [monster.work app core: zeroshot execution + in-process pi runtime, fresh start](decisions/monster-work-app-core-zeroshot-execution-in-process-pi-runti.md) — Refined during the grill-docs session (2026-12-03): the `app/` rebuild is a **fresh app with no history** — no migration of `~/.chief/data`.… (2026-12-03)
- [Monorepo hosts monster.work as the product home (site/ + app/)](decisions/monorepo-hosts-monster-work-as-the-product-home-site-app.md) — The monorepo splits into `site/` (Doorway) and `app/` — a complete rebuild of chief, renamed **monster.work**, per the user's stack preferen… (2026-12-03)
- [Planned Railway wiring: Doorway at apex, App at app.monster.work](decisions/planned-railway-wiring-doorway-at-apex-app-at-app-monster-wo.md) — Domain plan: `monster.work` apex → Doorway (site service), `app.monster.work` → App service. Note the App surface will deploy as a page that… (2026-12-03)

## Preferences & Conventions

- [Stack preferences live at E:\stack-preferences-smb.md](preferences/stack-preferences-live-at-e-stack-preferences-smb-md.md) — The user maintains canonical stack preferences in `E:\stack-preferences-smb.md`, to be applied "where applicable" to any rebuild. Key deltas… (2026-12-03)

## Recent Learnings — development patterns

- [Pairing token seam for local vs hosted build](learnings/pairing-token-seam-for-local-vs-hosted-build.md) — The MVP uses an in-process pi with a token seam so the local loopback architecture can later be hardened/swapped against a hosted build with… (2026-12-03)
- [Grill session settled six chief ADRs (0017–0022)](learnings/grill-session-settled-six-chief-adrs-0017-0022.md) — The grill-with-docs session produced settled ADRs 0017–0022 covering: pairing token auth, fresh rebuild as monorepo, zeroshot core, in-proce… (2026-12-03)
- [Chief process died silently for an hour; server availability cannot rely on manual starts](learnings/chief-process-died-silently-for-an-hour-server-availability-.md) — A real incident: the chief process died silently and the DB was dead for an hour before anyone noticed. Any remote-control surface (monster.… (2026-12-03)
- [Chief vs zeroshot domain gap](learnings/chief-vs-zeroshot-domain-gap.md) — Zeroshot natively provides JSON graph profiles, per-run records, verdicts, human approvals, and Active Memory, but has no counterpart to chi… (2026-12-03)
- [ADR numbering for chief/new-project chain](learnings/adr-numbering-for-chief-new-project-chain.md) — Chief's ADR chain sits at 0018; the two new decisions land as ADR-0019 (zeroshot as core) and ADR-0020 (in-process pi embed). Scout showed 0… (2026-12-03)
- [Chief SPA build provenance has no natural source in the monorepo](learnings/chief-spa-build-provenance-has-no-natural-source-in-the-mono.md) — Chief (E:/plugins.monster/chief) is not on GitHub, but the monorepo's `apps/app` must serve its adapter-static SPA build. Three options exis… (2026-12-03)
- [monster.work repo & Railway project are empty shells; domain parked at GoDaddy](learnings/monster-work-repo-railway-project-are-empty-shells-domain-pa.md) — `monstrous-dev/monster.work` on GitHub and the existing `monster.work` Railway project both exist but contain nothing. The domain `monster.w… (2026-12-03)

## Architecture

- [File tree](architecture/file-tree.md) — Complete project file listing with per-file descriptions. (2026-12-03)

<!-- wiki-memory:end -->
