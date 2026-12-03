---
type: Learning
title: Windows node resolves POSIX /tmp to cwd drive
description: Git Bash rewrites `/tmp` to a Windows temp path **only in path arguments of the command line itself** — it does not rewrite strings inside a Node script. So whe
tags: [windows, git-bash, node, paths]
timestamp: "2026-12-03T21:08:26.994Z"
---

# Windows node resolves POSIX /tmp to cwd drive

Git Bash rewrites `/tmp` to a Windows temp path **only in path arguments of the command line itself** — it does not rewrite strings inside a Node script. So when a Node process spawned from Git Bash writes to `"/tmp/..."`, Windows resolves the POSIX-looking path against the process's cwd **drive** → `<cwd drive>:\tmp` (e.g. `E:\tmp`), silently creating a stray directory.

Working method: inside scripts (test fixtures, spawned helpers), always use explicit Windows paths (`E:/tmp/...`, or `process.env.TEMP`) for files written by node — never assume the bash `/tmp` rewrite carries through.
