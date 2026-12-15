---
type: Learning
title: "Local server restart hygiene: verify PID, check CORS preflight"
description: Restart the local monster.work server by identifying the exact PID serving `scripts/start.mjs` and killing by PID, then confirm health via `healthz` and a CORS 
tags: [devops, local-server]
timestamp: "2026-12-15T10:15:52.568Z"
---

# Local server restart hygiene: verify PID, check CORS preflight

Restart the local monster.work server by identifying the exact PID serving `scripts/start.mjs` and killing by PID, then confirm health via `healthz` and a CORS preflight returning **204** — a 204 confirms no stale manifest is cached. Verify `/api/version` stamps the new build before pushing.
