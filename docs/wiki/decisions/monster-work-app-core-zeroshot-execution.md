---
type: Decision
title: "monster.work app core: zeroshot execution + in-process pi runtime, fresh start"
description: "ADR-0019 — Refined during the grill-docs session (2026-12-03): the `app/` rebuild is a **fresh app with no history** — no migration of `~/.chief/data`. Its execution core "
tags: [monster.work, zeroshot, pi, architecture, rebuild, adr-0019]
status: accepted
resource: app/src/lib/server/zeroshot.ts
timestamp: "2026-12-10T11:17:53.415Z"
---

# monster.work app core: zeroshot execution + in-process pi runtime, fresh start

ADR-0019 (zeroshot core; chain continues with ADR-0020 in-process pi, ADR-0021 thin manager). Refined during the grill-docs session (2026-12-03): the `app/` rebuild is a **fresh app with no history** — no migration of `~/.chief/data`. Its execution core is **zeroshot** (`the-open-engine/zeroshot`): work items run as zeroshot runs through native JSON graph profiles; the webapp consumes zeroshot programmatically (JSON-RPC `target serve`, `--result-file` receipts, per-run records) and manages work on top (intake, board/inbox/feed, approvals, delivery). The webapp's own agent intelligence (grilling, classification chat, work-item conversations) embeds **pi in-process** via the SDK per `E:\.dev-patterns\pi-dev-in-process-agent-runtime` (Jantje production pattern). Zeroshot nodes keep zeroshot's own pi CLI adapter. Management domain is zeroshot-native thin manager (chief ADR-0021): intake → work item → linked zeroshot run id via named profiles; no chief archetype/graph-version machinery; chief's UX inventions (inbox tabs, milestones feed, approval gate, recap notes) survive as behavior. Chief ADRs: 0018 (fresh rebuild + retirement), 0019 (zeroshot core), 0020 (in-process pi), 0021 (thin manager).

Execution-side evolution since this ADR (each with its own concept): named per-work-type profiles ([[archetype-profiles-standalone-zeroshot-configs]]), per-run token/log/receipt observability ([[run-observability-per-run-tokens-logs-artifact]]), the idle watchdog that settles silent runs from their own evidence ([[idle-watchdog-settles-silent-runs]]), and the run-limit module — `maxConcurrentRuns` (default 1, cap 8) with **one cluster per working tree** ([[run-limits-module-and-maxconcurrentruns-setting]], 0.9.3).
