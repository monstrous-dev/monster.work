---
type: Learning
title: "Work-type graph model: 5 node kinds, pass/reject edges, shared shape"
description: "All four seed graphs share one shape: worker → parallel reviewers (pass/reject labeled edges) → approval → delivery, with `maxRepairLoops: 2` bounding reject cy"
tags: [pi-runtime, graphs]
timestamp: "2026-12-17T09:33:20.567Z"
---

# Work-type graph model: 5 node kinds, pass/reject edges, shared shape

All four seed graphs share one shape: worker → parallel reviewers (pass/reject labeled edges) → approval → delivery, with `maxRepairLoops: 2` bounding reject cycles. Node kinds are `worker | reviewer | script | approval | delivery`; reviewers emit a literal `PASS`/`REJECT` final line as the deterministic routing signal, and a missing verdict fails closed to reject.

Approval/delivery map onto the existing review gate (status `review`) and delivery contract — UI already exists for both.
