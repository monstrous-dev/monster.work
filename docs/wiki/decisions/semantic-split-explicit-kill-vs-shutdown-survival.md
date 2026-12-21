---
type: Decision
title: "Semantic split: explicit kill vs shutdown survival"
description: `stopPiRun` remains an explicit user kill, but server shutdowns abort nothing in flight — running walks are left resumable, and the boot reconciliation pass res
tags: [shutdown, resume, architecture]
resource: app/src/lib/server/pirun.ts
timestamp: "2026-12-17T16:28:35.136Z"
---

# Semantic split: explicit kill vs shutdown survival

`stopPiRun` remains an explicit user kill, but server shutdowns abort nothing in flight — running walks are left resumable, and the boot reconciliation pass resumes `running` walks only (via the SDK's `forkFrom`, the recipe proven by direct.ts and the chat fork).

Parked review gates do NOT need resume: `approveItem`'s gate-less fallback already delivers approval/rejection across restarts. An earlier version wrongly re-parked and created duplicate walks for parked runs — removed.
