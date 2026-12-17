---
type: Learning
title: Parked approval gates don't survive server restarts
description: "SUPERSEDED by 0.15.0 (same day): parked gates now survive restarts — boot reconciliation leaves them parked and Approve/Reject settle them across the restart (0.15.1's gate-less fallback also settles the run row). Kept as history."
tags: [runs, restart, approval-gate, superseded]
timestamp: "2026-12-17T14:56:33.465Z"
---

# Parked approval gates don't survive server restarts

> **Superseded by 0.15.0 (2026-12-17, hours later).** The gap this records is closed: boot
> reconciliation now **leaves** a parked run parked, Approve/Reject work across the restart, and
> the gate-less approve fallback settles the parked run row too (0.15.1). See
> [[run-work-type-graphs-on-embedded-pi]] and the 0.15.0/0.15.1 changelog entries.

A run parked at the review/approval gate is settled as **failed** by boot reconciliation on restart (`interrupted at the approval gate`, then a 409 on later approve). Any restart during a parked run kills it — restarts must be planned around parked gates. Filed as a product gap.
