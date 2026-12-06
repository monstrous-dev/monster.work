---
type: Rule
title: Kill only the exact PID during e2e restarts
description: When restarting the dev/e2e server, kill only this run's exact PID (house rule) rather than pkill by name — avoids nuking unrelated processes during iterative e
tags: [process, e2e]
timestamp: "2026-12-06T10:53:43.448Z"
---

# Kill only the exact PID during e2e restarts

When restarting the dev/e2e server, kill only this run's exact PID (house rule) rather than pkill by name — avoids nuking unrelated processes during iterative e2e rounds.
