---
type: Entity
title: run-chat seeded session endpoint
description: "`POST /api/runs/[id]/chat` seeds a fresh app-owned pi session in the project folder (~/.monster.work/pi-agent/sessions/) whose first message carries the run's f"
tags: [chat, sessions, api]
timestamp: "2026-12-15T17:47:59.084Z"
---

# run-chat seeded session endpoint

`POST /api/runs/[id]/chat` seeds a fresh app-owned pi session in the project folder (~/.monster.work/pi-agent/sessions/) whose first message carries the run's full ledger transcript (capped 40k chars), registers it as a direct session, and opens `/chat/<key>` (chief-style canvas). One chat per run — repeat opens reuse the fork. `SessionManager.forkFrom` / fork-from-file path exists but is unused today.
