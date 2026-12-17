---
type: Decision
title: Idle watchdog in the processor tick settles silent runs from their own evidence
description: "REMOVED in 0.14.0 with the zeroshot engine — the idle watchdog and its settleStalledRuns/orphan-ledger sweep are deleted. Pi runs are in-process sessions whose session events ARE the liveness signal; the timeout ceiling is the work type's timeoutMinutes, on exceed the session is aborted and the run settles failed — no stall watchdog needed (pirun.ts)."
tags: [architecture, watchdog, monster.work, removed]
status: superseded
resource: app/src/lib/server/pirun.ts
timestamp: "2026-12-17T11:46:48.864Z"
---

# Idle watchdog in the processor tick settles silent runs from their own evidence

> **Removed in 0.14.0 (2026-12-17).** The watchdog was a zeroshot-era device: a subprocess whose
> only liveness signal was stdout chunks. With the engine gone ([[zeroshot-engine-removal-in-0-14-0]])
> the watchdog, `settleStalledRuns` and the `mapOrphanRunLedgers` sweep are deleted. Pi runs are
> in-process sessions ([[in-process-pi-embed-jantje-pattern]]): the session events ARE the
> liveness signal (bridged into the run-log SSE), and there is no silent state to detect —
> `pirun.ts` states it directly: *"the timeout ceiling is the work type's timeoutMinutes; on
> exceed the session is aborted (the chat stop endpoints' pattern) and the run settles failed —
> no stall watchdog needed."* The rope ([[engine-runs-cap-at-20-minutes]] → per-type
> `timeoutMinutes`) is the only settle path for stuck runs.

## The historical mechanism (zeroshot era, 2026-12-05 → 0.14.0)

Added an idle watchdog (commit `b1209db`) rather than relying on process exit alone: it tracked last activity per run from stdout chunks, and after 5 minutes of silence settled the run using the strongest available evidence — result file first, then the cluster ledger (`VALIDATION_RESULT`/`TASK_COMPLETED` = pass with an explicit warning that the result file never appeared; `TASK_FAILED` = failure), otherwise an honest `stalled: no output for N min` — and killed the process so the slot freed.

Direction shift (historical): treat cluster-ledger evidence as a legitimate settle source, not just the CLI's own result artifact.

Refreshed 2026-12-15 (0.9.6, zeroshot era): `settleStalledRuns` also ended with a **`mapOrphanRunLedgers` sweep** — runs the watchdog's branch (3) closed with `runId: null` left their (existing) cluster ledger unreachable for /session, /logs, the terminal and the chat seed, all of which keyed off `runs.runId`; the sweep repaired the mapping on the same tick, early-outing on the first query when nothing was orphaned. See [[ledger-mapping-key-in-first-system-message]] and [[receipt-settled-runs-never-get-runid]]. The orphan-ledger problem it patched died with the engine: pi runs record `sessionId`/`sessionFile` in the receipt itself.
