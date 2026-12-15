---
type: Decision
title: Share pi's native session store between monster.work and terminal clients
description: Decision to stop parking direct sessions in `~/.monster.work/direct-sessions` and instead write them via `SessionManager.create(projectPath)` into pi's native p
tags: [sessions, adr-0020, pi]
resource: app/src/lib/server/session-store.ts
timestamp: "2026-12-11T10:53:25.252Z"
---

# Share pi's native session store between monster.work and terminal clients

Decision to stop parking direct sessions in `~/.monster.work/direct-sessions` and instead write them via `SessionManager.create(projectPath)` into pi's native per-cwd store (`~/.pi/agent/sessions/--<encoded-cwd>--/`). This narrows ADR-0020's isolation principle: auth/models stay app-owned, but the sessions root becomes deliberately shared so `/resume` in any project folder shows monster.work sessions. Managed item sessions stay app-owned but may get a fork-on-close hand-off (`SessionManager.forkFrom`) into the project dir at the done gate. Requires one-time migration copy of existing direct-session files.
