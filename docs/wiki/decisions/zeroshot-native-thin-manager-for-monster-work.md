---
type: Decision
title: Zeroshot-native thin manager for monster.work webapp
description: "ADR-0021 — SUPERSEDED by the 0.14.0 engine removal: the intake → work item → linked zeroshot run id model and named-profile launches are history; every work type walks on the embedded pi runtime. Kept as the historical record."
tags: [zeroshot, chief, architecture, adr-0021]
status: superseded
timestamp: "2026-12-10T11:17:53.415Z"
---

# Zeroshot-native thin manager for monster.work webapp

> **Superseded (2026-12-17, 0.14.0).** The zeroshot engine is removed ([[zeroshot-engine-removal-in-0-14-0]]):
> no more linked zeroshot run ids, no named profiles ([[archetype-profiles-standalone-zeroshot-configs]]),
> no idle watchdog. Runs are rows in the app's own ledger, executed by the in-process pi runtime
> ([[run-work-type-graphs-on-embedded-pi]]). Chief's UX inventions this ADR preserved (inbox tabs,
> milestones feed, approval gate, recap notes) all survived the swap — the manager behavior outlived
> the engine it was built on.

ADR-0021. Recommended (a): the webapp keeps intake → work item → linked zeroshot run id and launches runs via named zeroshot profiles; feed and approvals are zeroshot events/approvals surfaced. Chief's archetype/versioned-graph machinery is NOT ported — its inventions (inbox tabs, milestones-only feed, approval gate, hamster notes) survive as manager behavior, not data model.

Refreshed 2026-12-06 (zeroshot era, historical): the profile machinery carried the run's rope — `execute()` in zeroshot.ts read `timeoutMinutes` from the item's work type (chief parity: default/bugfix 20, feature 40, chore 15 — the same defaults that survive in `work-types.ts` today). Since 2026-12-10 the rope was only the ceiling for *busy* runs; a silent cluster settled early from its own evidence ([[idle-watchdog-settles-silent-runs]], removed in 0.14.0). See [[archetype-controls-become-work-types-feature]] and [[archetype-profiles-standalone-zeroshot-configs]] for the profile/config history.
