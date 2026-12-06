---
type: Decision
title: Zeroshot-native thin manager for monster.work webapp
description: "ADR-0021 — Recommended (a): the webapp keeps intake → work item → linked zeroshot run id and launches runs via named zeroshot profiles; feed and approvals are zeroshot eve"
tags: [zeroshot, chief, architecture, adr-0021]
resource: app/src/lib/server/zeroshot.ts
timestamp: "2026-12-06T10:16:56.739Z"
---

# Zeroshot-native thin manager for monster.work webapp

ADR-0021. Recommended (a): the webapp keeps intake → work item → linked zeroshot run id and launches runs via named zeroshot profiles; feed and approvals are zeroshot events/approvals surfaced. Chief's archetype/versioned-graph machinery is NOT ported — its inventions (inbox tabs, milestones-only feed, approval gate, hamster notes) survive as manager behavior, not data model.

Refreshed 2026-12-06: the profile machinery now also carries the run's rope — `execute()` in zeroshot.ts reads `timeoutMinutes` from the item's work type via `getWorkTypeSettings` (chief parity: default/bugfix 20, feature 40, chore 15), so each cluster gets its work type's rope instead of the old fixed 20-minute cap; `RUN_TIMEOUT_MS` (20 min) remains the exported default that tests and the next-action copy reference. See [[archetype-controls-become-work-types-feature]] and [[archetype-profiles-standalone-zeroshot-configs]] for the profile/config details.
