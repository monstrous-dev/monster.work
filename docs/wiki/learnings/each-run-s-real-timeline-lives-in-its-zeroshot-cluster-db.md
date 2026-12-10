---
type: Learning
title: Each run's real timeline lives in its zeroshot cluster DB
description: Per-run ground truth (worker start, `TASK_COMPLETED`, `VALIDATION_RESULT`, validation verdicts) is in `~/.zeroshot/<cluster-id>.db` — e.g. `~/.zeroshot/binary-w
tags: [zeroshot, logs, debugging]
timestamp: "2026-12-10T08:54:56.046Z"
---

# Each run's real timeline lives in its zeroshot cluster DB

Per-run ground truth (worker start, `TASK_COMPLETED`, `VALIDATION_RESULT`, validation verdicts) is in `~/.zeroshot/<cluster-id>.db` — e.g. `~/.zeroshot/binary-wave-97.db`. The cluster id is discoverable from the run, and the DB is the fastest way to tell "work is slow" apart from "settle logic is slow".

Read the ledger timeline first when a run looks stuck; it usually shows the work finished long before the run row settled.
