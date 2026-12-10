---
type: Learning
title: One-writer detection for pi native session files
description: Direct sessions now live in pi's native `~/.pi/agent/sessions/--<encoded project>--/` store, shared with any pi terminal. When a terminal writes a session file 
tags: [sessions, direct-mode, pi]
timestamp: "2026-12-10T12:48:54.373Z"
---

# One-writer detection for pi native session files

Direct sessions now live in pi's native `~/.pi/agent/sessions/--<encoded project>--/` store, shared with any pi terminal. When a terminal writes a session file the app knows about, the app warns "reopened — the session file changed on disk" (turn-write heartbeat + acquire-time external-change detection) instead of silently branching history.
