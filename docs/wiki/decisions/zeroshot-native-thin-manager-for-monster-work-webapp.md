---
type: Decision
title: Zeroshot-native thin manager for monster.work webapp
description: "ADR-0021 — Recommended (a): the webapp keeps intake → work item → linked zeroshot run id and launches runs via named zeroshot profiles; feed and approvals are zeroshot eve"
tags: [zeroshot, chief, architecture, adr-0021]
timestamp: "2026-12-03T13:24:37.276Z"
---

# Zeroshot-native thin manager for monster.work webapp

ADR-0021. Recommended (a): the webapp keeps intake → work item → linked zeroshot run id and launches runs via named zeroshot profiles; feed and approvals are zeroshot events/approvals surfaced. Chief's archetype/versioned-graph machinery is NOT ported — its inventions (inbox tabs, milestones-only feed, approval gate, hamster notes) survive as manager behavior, not data model.
