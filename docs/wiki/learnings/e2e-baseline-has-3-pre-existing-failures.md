---
type: Learning
title: E2E baseline has 3 pre-existing failures
description: "The full e2e suite does not run clean on `main`: `projects`, `runs`, and `work-types` fail (16 passed / 3 failed at 0.9.0, with the targeted `tools.spec`, `inta"
tags: [testing, e2e, baseline, vitest]
timestamp: "2026-12-15T13:22:23.805Z"
---

# E2E baseline has 3 pre-existing failures

The full e2e suite does not run clean on `main`: `projects`, `runs`, and `work-types` fail (16 passed / 3 failed at 0.9.0, with the targeted `tools.spec`, `intake.spec`, and `visual.spec` passing 3/3). Treat those three as the baseline when judging a change rather than chasing them, and prefer running the narrow feature specs for signal while iterating.

Unit coverage is the reliable gate here: `npm run check` (0 errors/warnings), `npm run test` (703 passed / 60 files), and `npm run build`.
