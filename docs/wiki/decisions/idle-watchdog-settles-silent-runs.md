---
type: Decision
title: Idle watchdog in the processor tick settles silent runs from their own evidence
description: "Added an idle watchdog (commit `b1209db`) rather than relying on process exit alone: it tracks last activity per run from stdout chunks, and after 5 minutes of silence settles the run from the strongest available evidence — result file, then cluster ledger, else an honest `stalled` — and kills the process so the slot frees."
tags: [architecture, watchdog, monster.work]
resource: app/src/lib/server/zeroshot.ts
timestamp: "2026-12-10T08:54:56.099Z"
---

# Idle watchdog in the processor tick settles silent runs from their own evidence

Added an idle watchdog (commit `b1209db`) rather than relying on process exit alone: it tracks last activity per run from stdout chunks, and after 5 minutes of silence settles the run using the strongest available evidence — result file first, then the cluster ledger (`VALIDATION_RESULT`/`TASK_COMPLETED` = pass with an explicit warning that the result file never appeared; `TASK_FAILED` = failure), otherwise an honest `stalled: no output for N min` — and kills the process so the slot frees.

Direction shift: treat cluster-ledger evidence as a legitimate settle source, not just the CLI's own result artifact.

Refreshed 2026-12-15 (0.9.6): `settleStalledRuns` now also ends with a **`mapOrphanRunLedgers` sweep** — runs the watchdog's branch (3) closes with `runId: null` leave their (existing) cluster ledger unreachable for /session, /logs, the terminal and the chat seed, all of which key off `runs.runId`; the sweep repairs the mapping on the same tick, early-outing on the first query when nothing is orphaned. See [[ledger-mapping-key-in-first-system-message]] and [[receipt-settled-runs-never-get-runid]].
