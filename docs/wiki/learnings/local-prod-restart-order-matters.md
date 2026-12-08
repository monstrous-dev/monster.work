---
type: Learning
title: Local prod restart order matters
description: "Restarting the local production server during a rebuild caused stale-chunk regressions. Correct order: kill the server BEFORE running the rebuild, then restart;"
tags: [deploy, local-prod]
timestamp: "2026-12-08T23:01:50.036Z"
---

# Local prod restart order matters

Restarting the local production server during a rebuild caused stale-chunk regressions. Correct order: kill the server BEFORE running the rebuild, then restart; a preflight check (expecting 204) verifies the new build is live.
