---
type: Decision
title: Dev servers run until explicitly stopped
description: "User decision: a dev server started from the preview chip persists across tab close, mode switch, and app-server restart (pid recorded in DB so Stop always work"
tags: [dev-server, lifecycle]
resource: app/src/lib/server/devserver.ts
timestamp: "2026-12-10T11:12:41.705Z"
---

# Dev servers run until explicitly stopped

User decision: a dev server started from the preview chip persists across tab close, mode switch, and app-server restart (pid recorded in DB so Stop always works and the chip shows honest state post-restart). Auto-stop was considered and rejected; flagged in spec §11.6 as revisitable.
