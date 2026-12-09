---
type: Learning
title: Idempotent boot seeds need an explicit success write
description: The demo seed initially passed tests with the success path never writing the `demo_seeded` ledger key — idempotency silently depended on an unwritten flag. When
tags: [seeding, idempotency, testing]
timestamp: "2026-12-08T15:24:27.488Z"
---

# Idempotent boot seeds need an explicit success write

The demo seed initially passed tests with the success path never writing the `demo_seeded` ledger key — idempotency silently depended on an unwritten flag. When a boot-time seed uses a marker key for one-time behavior, the success path must write that key as an explicit, tested step.
