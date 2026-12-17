---
type: Learning
title: E2E teardowns race the walk and hang the gate
description: Approve-item teardowns fired while the pi run was still `running` (409, no gate resolution), leaving the gate waiting forever. Every e2e teardown must wait-for-
tags: [testing, e2e, gotcha]
timestamp: "2026-12-17T16:28:35.227Z"
---

# E2E teardowns race the walk and hang the gate

Approve-item teardowns fired while the pi run was still `running` (409, no gate resolution), leaving the gate waiting forever. Every e2e teardown must wait-for-review before acting. Survival tests also must be split: parked-gate survival (gate-less approve) vs mid-walk resume (synthetic running row) — otherwise the in-process zombie walk races the resumed walk and nothing is honestly testable.
