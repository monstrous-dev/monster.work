---
type: Entity
title: run-limits module and `maxConcurrentRuns` setting
description: "`app/src/lib/server/run-limits.ts` owns the persisted `maxConcurrentRuns` setting (validated on read and write; a corrupt row falls back to 1), the running-run count, and the shared may-I-start predicate; range 1–4, default 1."
tags: [settings, api, runs]
resource: app/src/lib/server/run-limits.ts
timestamp: "2026-12-10T07:44:11.446Z"
---

# run-limits module and `maxConcurrentRuns` setting

`app/src/lib/server/run-limits.ts` owns the persisted `maxConcurrentRuns` setting (validated on read and write; a corrupt row falls back to 1), the running-slot count, and the shared "may I start?" predicate. Range is 1–8, default 1 (cap raised 4 → 8 in 0.9.3).

Exposed via `GET/PUT /api/settings/concurrency` and a "Runs at once" row in Settings → Agent (the renamed Runtime tab). Refusals surface as a 409 with a plain sentence rather than a silent spawn.
