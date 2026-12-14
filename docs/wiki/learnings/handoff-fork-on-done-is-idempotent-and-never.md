---
type: Learning
title: Handoff/fork-on-done is idempotent and never fails approval
description: Fork-on-done at the three done-paths (approve gate, leave-local in setDeliveryLevel, leave-local in finishRun) writes `work_items.handoffSessionFile` (schema v1
tags: [handoff, schema-v10]
timestamp: "2026-12-10T12:48:54.459Z"
---

# Handoff/fork-on-done is idempotent and never fails approval

Fork-on-done at the three done-paths (approve gate, leave-local in setDeliveryLevel, leave-local in finishRun) writes `work_items.handoffSessionFile` (schema v10) through a writer seam in workitems.ts. Fork failures never block the approval, and repeats are no-ops.
