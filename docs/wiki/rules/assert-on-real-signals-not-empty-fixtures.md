---
type: Rule
title: Assert on real signals, not empty fixtures
description: When writing tests against the graph/walk fixtures, empty reviewer replies cause the factory to return an undefined session and the walker silently produces no 
tags: [testing, fixtures]
timestamp: "2026-12-17T13:54:44.573Z"
---

# Assert on real signals, not empty fixtures

When writing tests against the graph/walk fixtures, empty reviewer replies cause the factory to return an undefined session and the walker silently produces no `[build]` lines — that absence is correct fixture behavior, not a bug. Use the fixture's existing `passReviews()` helper, and assert on reviewer verdict lines (the real signal) rather than counting worker output that the fake intentionally doesn't yield.
