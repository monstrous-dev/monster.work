---
type: Learning
title: monster.work only settles a run when the CLI process exits
description: A run's status is not derived from the cluster's own ledger — the processor waits for the child CLI process to exit and for a result file to be written. If the 
tags: [monster.work, runs, stalls]
timestamp: "2026-12-10T08:54:55.965Z"
---

# monster.work only settles a run when the CLI process exits

A run's status is not derived from the cluster's own ledger — the processor waits for the child CLI process to exit and for a result file to be written. If the CLI hangs after the cluster already finished, the run row stays `running` indefinitely even though the work is done.

Observed in run 35 (`binary-wave-97`): cluster logged `TASK_COMPLETED` + `VALIDATION_RESULT` at 07:47:19, but the run stayed `running` for another ~49 minutes of total silence — 93% of wall clock was dead waiting, not work.
