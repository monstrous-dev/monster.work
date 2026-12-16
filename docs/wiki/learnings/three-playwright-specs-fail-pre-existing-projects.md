---
type: Learning
title: Three Playwright specs fail pre-existing (projects, runs, work-types)
description: "The full Playwright suite is not green: `e2e/projects.spec.ts` clicks `Browse…` on `/projects` without opening the New project modal first (modal is closed by d"
tags: [testing, playwright, e2e]
timestamp: "2026-12-15T12:54:38.700Z"
---

# Three Playwright specs fail pre-existing (projects, runs, work-types)

The full Playwright suite is not green: `e2e/projects.spec.ts` clicks `Browse…` on `/projects` without opening the New project modal first (modal is closed by default), `e2e/runs.spec.ts` fails a chips-filter assertion, and `e2e/work-types.spec.ts` expects a `Saved` status element. All three touch surfaces unrelated to the SFE/tools feature.

These are long-standing, not regressions — matching failure artifacts were already tracked in the repo before the tools work. Treat 16 passed / 3 failed as the current baseline for the full suite, and don't chase those three while verifying an unrelated change.
