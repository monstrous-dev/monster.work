---
type: Learning
title: Manual /run route bypassed the processor's slot check
description: "The background processor enforced a single-slot rule, but `POST /api/items/:id/run` spawned runs directly and ignored it — that hole is how five clusters launched onto one working tree."
tags: [concurrency, runs, architecture]
timestamp: "2026-12-10T07:44:11.391Z"
---

# Manual /run route bypassed the processor's slot check

The background processor enforced a single-slot rule, but `POST /api/items/:id/run` spawned runs directly and ignored it — that hole is how five clusters launched onto one working tree. Any concurrency policy must be enforced at *every* spawn path, not just the processor.

Evidence: five parallel agents started from manual `/run` calls; the fix added a shared predicate that both paths now consult, and the manual route returns 409 instead of spawning.
