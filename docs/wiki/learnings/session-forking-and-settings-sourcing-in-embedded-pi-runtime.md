---
type: Learning
title: Session forking and settings sourcing in embedded pi runtime
description: Runs create sessions via `SessionManager.create(cwd)` or `SessionManager.forkFrom(resumeFrom, cwd)` for interrupted runs; `SettingsManager.inMemory(...)` is see
tags: [pi, sessions]
timestamp: "2026-12-17T16:23:49.572Z"
---

# Session forking and settings sourcing in embedded pi runtime

Runs create sessions via `SessionManager.create(cwd)` or `SessionManager.forkFrom(resumeFrom, cwd)` for interrupted runs; `SettingsManager.inMemory(...)` is seeded from app-owned pi files near `~/.monster.work` (via `piPaths()`), with `DefaultResourceLoader` disabling extensions/skills/context files. Auth/model resolution comes from `getRuntime(home)` reading `~/.pi/agent/auth.json`/`models.json`.
