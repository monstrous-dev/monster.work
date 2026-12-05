---
type: Learning
title: "Seeding the delivery gate in E2E: run done + item review, bare-remote scratch repos, feed prose cleaning"
description: "Three facts from driving the full workflow in E2E (`app/e2e/workflow.spec.ts`, 2026-12-04):"
tags: [e2e, seeding, git, feed, gotcha]
resource: app/e2e/workflow.spec.ts
timestamp: "2026-12-04T23:48:45.535Z"
---

# Seeding the delivery gate in E2E: run done + item review, bare-remote scratch repos, feed prose cleaning

Three facts from driving the full workflow in E2E (`app/e2e/workflow.spec.ts`, 2026-12-04):

1. **Seeding a gate-state item**: the real `finishRun` shape for "waiting on your yes" is run row `status='done'` + work_item `status='review'` — NOT run status 'review' (that's the engine's "run paused for a review" outcome, a different panel). Seed via `node:sqlite` `DatabaseSync` on `e2e/.ledger/monster.db` (safe while the test server is idle).

Facts 2 and 3 live in their own concepts: the hermetic push gate ([[e2e-delivery-gate-runs-real-git]] — scratch repo, bare upstream, never mock git) and feed prose cleaning ([[machine-only-push-output-yields-empty-feed-text]] — machine-only note text falls back to the generic placeholder; also scope feed asserts to the run's timestamped title because the reused dev server keeps old entries).

Also fixed en route: `getWorkItemDetail` enriched against `[item]` alone, so a blocked item's own page could never show `blocked` (the byPublicId lookup missed the blocker) — it now enriches against the full live board like the Inbox does (see [[item-detail-enriches-against-the-whole-board]]).
