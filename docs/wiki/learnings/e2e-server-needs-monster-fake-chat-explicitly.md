---
type: Learning
title: E2E server needs MONSTER_FAKE_CHAT explicitly and Git Bash mangles flags
description: The fake-chat seam in env.ts must be passed to the server process at launch — setting it only for the client script does nothing. Also Git Bash mangles the flag
tags: [e2e, env, git-bash]
timestamp: "2026-12-06T10:53:43.437Z"
---

# E2E server needs MONSTER_FAKE_CHAT explicitly and Git Bash mangles flags

The fake-chat seam in env.ts must be passed to the server process at launch — setting it only for the client script does nothing. Also Git Bash mangles the flag; use the escaped form when launching. Process shutdown should call the chat's `stopAll()` via hooks.server.ts.
