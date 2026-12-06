---
type: Entity
title: /work-types pages
description: `/work-types` lists all work types; `/work-types/<slug>` controls per-type delivery default, auto-run, auto-confirm, timeout minutes (5–120), and cluster-config override. Backed by a se
tags: [routes, work-types]
resource: app/src/lib/server/work-types.ts
timestamp: "2026-12-06T09:08:54.323Z"
---

# /work-types pages

`/work-types` lists all work types; `/work-types/<slug>` controls per-type delivery default, auto-run, auto-confirm, timeout minutes (5–120; defaults 20/20/40/15 for default/bugfix/feature/chore), and cluster-config override. Backed by a server module (`app/src/lib/server/work-types.ts`), schema migration v6 (`deliverySet`), API routes (`/api/work-types`, `/api/work-types/[slug]`), and runtime wiring (`setDeliveryLevel`, `confirmClassification`, processor hooks, zeroshot `execute()`).
