---
type: Rule
title: Run state-mutating e2e specs on a fresh ledger
description: Feature e2e specs that write under `.monster/` (e.g. `tools.spec.ts` scans and writes `.monster/sfe.json`, then asserts the resulting intake work item) depend o
tags: [testing, e2e, ledger]
timestamp: "2026-12-15T12:54:38.757Z"
---

# Run state-mutating e2e specs on a fresh ledger

Feature e2e specs that write under `.monster/` (e.g. `tools.spec.ts` scans and writes `.monster/sfe.json`, then asserts the resulting intake work item) depend on clean ledger state. Run them against a fresh ledger, not one already used by the full suite, or the intake/discovery assertions can drift.

Evidence: `tools.spec.ts`, `intake.spec.ts`, and `visual.spec.ts` all passed once re-run on a fresh ledger after the full-suite run.
