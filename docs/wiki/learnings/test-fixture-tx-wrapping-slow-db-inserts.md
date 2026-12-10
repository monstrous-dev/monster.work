---
type: Learning
title: Test fixture transaction wrapping for slow DB inserts
description: Full-suite runs can push per-test DB fixture setup (e.g. 810 row-inserts on disk) past the 5s default test timeout, even when the test passes alone — a timeout 
tags: [testing, database, flaky-tests]
timestamp: "2026-12-10T10:59:48.869Z"
---

# Test fixture transaction wrapping for slow DB inserts

Full-suite runs can push per-test DB fixture setup (e.g. 810 row-inserts on disk) past the 5s default test timeout, even when the test passes alone — a timeout under load, not a logic failure. Fix: wrap fixture seeding in a single transaction and bump the test's timeout headroom.
