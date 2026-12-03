---
type: Learning
title: "Git Bash rewrites /PID into a path — set MSYS_NO_PATHCONV=1 for taskkill"
description: "Under Git Bash / MSYS, `taskkill /PID <pid> /T /F` has its flag rewritten into a Windows path (C:/Program Files/Git/PID). Run it with MSYS_NO_PATHCONV=1, or double the slashes (//PID)."
tags: [git-bash, msys, taskkill, windows]
timestamp: "2026-12-03T20:20:51.696Z"
---

# Git Bash rewrites /PID into a path — set MSYS_NO_PATHCONV=1 for taskkill

MSYS path conversion turns the `/PID` flag of `taskkill /PID <pid> /T /F` into a Windows path (`C:/Program Files/Git/PID`), and the command fails or misbehaves. Run it as:

```bash
MSYS_NO_PATHCONV=1 taskkill /PID <pid> /T /F
```

or escape each slash as `//PID` / `//T` / `//F`.

House rule that still applies first: never kill Node by name; identify the exact PID (netstat / Win32_Process CommandLine) and kill only that PID tree.
