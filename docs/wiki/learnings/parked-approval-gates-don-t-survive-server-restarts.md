---
type: Learning
title: Parked approval gates don't survive server restarts
description: A run parked at the review/approval gate is settled as **failed** by boot reconciliation on restart (`interrupted at the approval gate`, then a 409 on later app
tags: [runs, restart, approval-gate]
timestamp: "2026-12-17T14:56:33.465Z"
---

# Parked approval gates don't survive server restarts

A run parked at the review/approval gate is settled as **failed** by boot reconciliation on restart (`interrupted at the approval gate`, then a 409 on later approve). Any restart during a parked run kills it — restarts must be planned around parked gates. Filed as a product gap.
