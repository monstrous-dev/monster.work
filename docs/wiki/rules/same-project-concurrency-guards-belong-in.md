---
type: Rule
title: Same-project concurrency guards belong in candidates() as a skip, not a refusal
description: When adding concurrency limits that serialize per project, enforce the guard inside the processor's `candidates()` as a *skip* — throwing there parks the item a
tags: [concurrency, processor]
timestamp: "2026-12-15T15:57:31.545Z"
---

# Same-project concurrency guards belong in candidates() as a skip, not a refusal

When adding concurrency limits that serialize per project, enforce the guard inside the processor's `candidates()` as a *skip* — throwing there parks the item and scars it. Refusal copy (409) belongs only on the manual spawn path. Evidence: 2026-12-09 documented disaster of five clusters on one tree; the 0.9.3 ceiling raise (1–8) plus `hasLiveRunOnProject` (separator-normalized) follows this split.
