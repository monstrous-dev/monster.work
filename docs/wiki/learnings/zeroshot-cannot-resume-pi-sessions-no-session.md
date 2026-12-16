---
type: Learning
title: zeroshot cannot resume pi sessions — --no-session is contractual; OMP is the resumable provider
description: "Feasibility investigation (2026-12-15, v7.0.1 installed globally):"
tags: [zeroshot, sessions, feasibility, omp, pi]
timestamp: "2026-12-15T18:02:02.229Z"
---

# zeroshot cannot resume pi sessions — --no-session is contractual; OMP is the resumable provider

Feasibility investigation (2026-12-15, v7.0.1 installed globally):

**Q: Can zeroshot launch pi workers WITH a session (recorded/resumable)?** No — by design.
- The pi adapter pushes `--no-session` on every spawn (`addRequiredArgs`, adapters/pi.js) and the version contract *requires* pi to support that flag; resume/continue for pi throws a fail-closed contract error: "Pi CLI does not support resume/continue session control with a task-owned identity boundary" (`failClosedUnsupportedSessionControl`).
- `-r/--resume <sessionId>` / `-c/--continue` exist on `zeroshot task run` but only for Claude/Codex/OpenCode. OMP (oh-my-pi) is zeroshot's resumable provider (session partitions + ownership rows + `--omp-resume`).
- The captured provider session **id** is persisted in the task store (`~/.claude-zeroshot/store.db`, tasks.session_id — NULL for our pi runs; the id otherwise only exists in the per-run ledger's raw pi events), but with `--no-session` pi runs in-memory: **no session file exists anywhere** (verified by full-disk search for a recent worker id). `pi --session <id>` finds nothing.

**Consequence for monster.work:** "continue the run's session" can only mean seed-from-ledger (shipped 0.9.5: POST /api/runs/[id]/chat builds a fresh pi session whose first message carries the ledger transcript, 40k cap). Real recorded/resumable sessions would require either switching profiles to provider `omp` or an upstream zeroshot change; patching the installed adapter is fragile (wiped on npm -g update) and breaks their deliberate identity boundary.

Task store location gotcha: TASKS_DIR is `~/.claude-zeroshot` (legacy name), NOT `~/.zeroshot` — the per-run ledgers live in `~/.zeroshot/<runId>.db`.
