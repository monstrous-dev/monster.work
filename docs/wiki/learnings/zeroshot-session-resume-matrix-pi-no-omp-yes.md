---
type: Learning
title: "zeroshot session/resume matrix: pi no, OMP yes"
description: zeroshot v7.0.1 hard-requires `--no-session` for every pi worker (adapter `addRequiredArgs` + version assertion) and fail-closed throws if `resumeSessionId`/`co
tags: [zeroshot, pi, sessions]
timestamp: "2026-12-15T18:02:22.895Z"
---

# zeroshot session/resume matrix: pi no, OMP yes

zeroshot v7.0.1 hard-requires `--no-session` for every pi worker (adapter `addRequiredArgs` + version assertion) and fail-closed throws if `resumeSessionId`/`continueSession` reaches the pi adapter ("task-owned identity boundary"). The `-r/--resume` / `-c/--continue` flags on `zeroshot task run` apply only to Claude, Codex, and OpenCode.
