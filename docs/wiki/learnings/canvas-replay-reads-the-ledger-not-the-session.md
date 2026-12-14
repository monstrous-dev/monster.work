---
type: Learning
title: Canvas replay reads the ledger, not the session file
description: When a session is re-pointed (e.g. via `/new`), the direct-mode canvas replay falls back to the `project_events` ledger, which still contains the old transcript
tags: [canvas, replay, direct, bugfix]
timestamp: "2026-12-10T13:51:09.558Z"
---

# Canvas replay reads the ledger, not the session file

When a session is re-pointed (e.g. via `/new`), the direct-mode canvas replay falls back to the `project_events` ledger, which still contains the old transcript. The session file is updated correctly, but the UI keeps showing stale turns. Fix: use `getEntries()` for replay (the `'session'` event kind was unused and is now leveraged for the `/new` marker in `direct.ts`).
