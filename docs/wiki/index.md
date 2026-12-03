---
okf_version: "0.2"
---

# Project Knowledge Wiki

<!-- wiki-nav:start -->
## Navigation map

Auto-generated detailed index of every docs/wiki/ concept — the map the LLM uses to locate information. 11 concept(s). Regenerated on init and on wiki_mark_synced. Generated 2026-12-03T13:24:25.180Z.

Each entry: [title](concept-id.md) — description. Links are clickable in /wiki; pass the concept-id (link target minus .md) to wiki_get.

### Core concepts

- [Glossary](glossary.md) — Key terms for this project.
- [Overview](overview.md) — What this project contains and its structure.

### Architecture

- [File tree](architecture/file-tree.md) — Complete project file listing with per-file descriptions.

### Pages

- [Chief online surface handoff spec (option A)](pages/artifacts/chief-online-surface-handoff-spec-option-a.md) — Approved handoff spec for chief's two-surface architecture: static marketing homepage + hosted static SPA (`app.<domain>`) that serves chief's UI and calls the 
- [Page Templates](pages/TEMPLATES.md) — Reference templates for Concept, Entity, and Artifact pages. Follow these when using wiki_note_page.

### Decisions

- [Monorepo hosts monster.work as the product home (site/ + app/)](decisions/monorepo-hosts-monster-work-as-the-product-home-site-app.md) — The monorepo splits into `site/` (Doorway) and `app/` — a complete rebuild of chief, renamed **monster.work**, per the user's stack preferences file (`E:\stack-
- [monster.work app core: zeroshot execution + in-process pi runtime, fresh start](decisions/monster-work-app-core-zeroshot-execution-in-process-pi-runti.md) — Refined during the grill-docs session (2026-12-03): the `app/` rebuild is a **fresh app with no history** — no migration of `~/.chief/data`. Its execution core 
- [Planned Railway wiring: Doorway at apex, App at app.monster.work](decisions/planned-railway-wiring-doorway-at-apex-app-at-app-monster-wo.md) — Domain plan: `monster.work` apex → Doorway (site service), `app.monster.work` → App service. Note the App surface will deploy as a page that loads but cannot re

### Learnings

- [Chief SPA build provenance has no natural source in the monorepo](learnings/chief-spa-build-provenance-has-no-natural-source-in-the-mono.md) — Chief (E:/plugins.monster/chief) is not on GitHub, but the monorepo's `apps/app` must serve its adapter-static SPA build. Three options exist: (a) manual sync r
- [monster.work repo & Railway project are empty shells; domain parked at GoDaddy](learnings/monster-work-repo-railway-project-are-empty-shells-domain-pa.md) — `monstrous-dev/monster.work` on GitHub and the existing `monster.work` Railway project both exist but contain nothing. The domain `monster.work` is owned and pa

### Preferences

- [Stack preferences live at E:\stack-preferences-smb.md](preferences/stack-preferences-live-at-e-stack-preferences-smb-md.md) — The user maintains canonical stack preferences in `E:\stack-preferences-smb.md`, to be applied "where applicable" to any rebuild. Key deltas vs chief: Impeccabl
<!-- wiki-nav:end -->

An [OKF](https://github.com/earendil-works/okf) bundle documenting this project.

- [Overview](./overview.md) — What this project contains and its structure
- [File tree](./architecture/file-tree.md) — Complete project file listing
- [Glossary](./glossary.md) — Key terms for this project
- [Pages](./pages/) — Concepts, entities, and artifacts of this project
