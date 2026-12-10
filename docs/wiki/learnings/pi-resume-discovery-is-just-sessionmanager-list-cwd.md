---
type: Learning
title: pi /resume discovery is just SessionManager.list(cwd)
description: The `/resume` picker reads `SessionManager.list(cwd)`, which scans `~/.pi/agent/sessions/--<encoded-cwd>--/`. Any JSONL whose header carries the matching `cwd` 
tags: [pi, sessions]
timestamp: "2026-12-10T11:49:06.578Z"
---

# pi /resume discovery is just SessionManager.list(cwd)

The `/resume` picker reads `SessionManager.list(cwd)`, which scans `~/.pi/agent/sessions/--<encoded-cwd>--/`. Any JSONL whose header carries the matching `cwd` appears under "Current Folder"; everything under the sessions root appears in "All". So making sessions discoverable only requires writing them to that directory — no env vars or flags.
