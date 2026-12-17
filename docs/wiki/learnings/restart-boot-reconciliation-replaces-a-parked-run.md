---
type: Learning
title: Restart boot reconciliation replaces a parked run's receipt instead of merging it
description: "SUPERSEDED by 0.15.0 (same day): boot reconciliation no longer settles or replaces a parked receipt — parked runs stay parked and resumable; mid-walk runs resume from the saved walk state."
tags: [runs, restart, approval-gate, superseded]
timestamp: "2026-12-17T13:16:28.249Z"
---

# Restart boot reconciliation replaces a parked run's receipt instead of merging it

> **Superseded by 0.15.0 (2026-12-17, hours later).** Boot reconciliation now **skips** resumable
> walks instead of settling them: a parked run stays parked (Approve/Reject work across the
> restart; the 0.15.1 gate-less fallback settles the run row), and an interrupted mid-walk run
> resumes from its saved walk state with the worker session continued via `forkFrom`. The
> overwrite hazard this learning recorded is gone; the shutdown sweep settles nothing. See
> [[run-work-type-graphs-on-embedded-pi]].

Restarting the server while a run is parked at the approval gate does not cleanly resume: boot reconciliation settles the parked run as *failed-interrupted* and **replaces** its receipt. The worker's file edits survive in the tree, but the walk receipt and its evidence are orphaned, so the parked state cannot be resumed from — the item has to be retried as a fresh run.

This matters for sequencing any restart: capture the receipt, the worker diff, and the parked state **before** restarting. Known follow-up: reconciliation should merge into the existing receipt rather than overwrite it.
