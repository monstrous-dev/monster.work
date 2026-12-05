---
type: Learning
title: A deadline must resolve before its synchronous kill — and its test should own the clock
description: The flake
tags: [testing, vitest, windows, timebox, flaky]
resource: app/src/lib/server/capabilities.ts
timestamp: "2026-12-04T11:54:02.687Z"
---

# A deadline must resolve before its synchronous kill — and its test should own the clock

## The flake

`capabilities.test.ts > probeVersion — a real timeboxed spawn` failed 1-in-3 in the full suite (388/389) while passing in isolation. The test's bound was wall-clock: the hanging probe (deadline 300 ms) had to resolve within 3 s.

## The two causes

1. **Implementation:** the deadline callback called `killRecorded(child.pid)` BEFORE `finish(null)`. On win32 `killRecorded` is a synchronous `spawnSync('taskkill')`, so under CPU load the probe's own promise waited for taskkill — the deadline bounded nothing. Fixed in `app/src/lib/server/capabilities.ts`: resolve first, then kill.
2. **The test:** even after that, `spawn()` on Windows does `CreateProcess` synchronously BEFORE the probe's timer starts, and under the parallel suite that alone took > 5 s. No wall-clock margin is honest for "the deadline settles the probe". Fixed in the test with `vi.useFakeTimers()` around the hanging case only: a real child, the real deadline code, advance 299 ms → not settled, advance 1 ms → `resolves.toBeNull()`. Deterministic; the other three cases (missing binary, exit 3, silent) stay on real time.

## Rule

A timebox must settle its promise before any synchronous teardown it triggers; and a test of a deadline should own the clock, not race the machine's process creation. Three consecutive full runs at 391/391 afterwards.
