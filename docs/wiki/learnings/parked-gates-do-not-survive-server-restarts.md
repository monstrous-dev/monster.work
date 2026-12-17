---
type: Learning
title: Parked gates do not survive server restarts
description: "SUPERSEDED by 0.15.0 (same day): the resume-parked-walk feature this asked for shipped — parked runs stay parked and approve across restarts; mid-walk runs resume from the receipt's saved walk state via forkFrom."
tags: [gates, runs, deployment, superseded]
timestamp: "2026-12-17T15:12:23.198Z"
---

# Parked gates do not survive server restarts

> **Superseded by 0.15.0 (2026-12-17, hours later).** The filed feature shipped: a run parked at
> the gate stays parked across restarts (boot reconciliation leaves it; Approve/Reject settle it
> — the 0.15.1 gate-less fallback also settles the run row), and a mid-walk run resumes from the
> receipt's saved walk state via `forkFrom`. See [[run-work-type-graphs-on-embedded-pi]].

If a run is sitting at an approval gate when the server restarts (e.g. a Railway deploy), the walk settles as `interrupted`. The walk state itself is persisted in the receipt, so a *resume parked walk* feature is buildable but currently only filed, not implemented.
