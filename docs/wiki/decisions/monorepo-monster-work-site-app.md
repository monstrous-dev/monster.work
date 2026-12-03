---
type: Decision
title: Monorepo hosts monster.work as the product home (site/ + app/)
description: "The monorepo splits into `site/` (Doorway) and `app/` — a complete rebuild of chief, renamed **monster.work**, per the user's stack preferences file (`E:\stack-"
tags: [monorepo, monster.work, chief, architecture]
timestamp: "2026-12-03T13:06:59.746Z"
---

# Monorepo hosts monster.work as the product home (site/ + app/)

The monorepo splits into `site/` (Doorway) and `app/` — a complete rebuild of chief, renamed **monster.work**, per the user's stack preferences file (`E:\stack-preferences-smb.md`). This supersedes the earlier "convert all 4 superforms routes" plan: a fresh UI speaks REST from day one.

Scope settled on option (a): full product port — UI **and** local server (intake→classify→delegate→finalize pipeline, board/inbox/projects/work APIs, store, on-demand lifecycle with lock.json + serve launcher, /healthz, W3 CORS/token hardening). Dual-adapter: `adapter-node` locally (127.0.0.1:5190), `adapter-static` to Railway. Fresh app with NO history (no `~/.chief/data` migration); chief stays working until parity, then retires; chief's ADRs are the behavior spec, its code only reference. Execution core: zeroshot (ADR-0019); webapp agent intelligence: pi embedded in-process per the dev-patterns Jantje pattern (ADR-0020); prefs §22 (SvelteKit handles server+UI) holds.
