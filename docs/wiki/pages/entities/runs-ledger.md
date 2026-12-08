---
type: Entity
title: /runs ledger
description: "Cross-item run overview at `/runs`, a generalization of the existing `recentRuns` join pattern. Covered by an E2E that seeds a run with a timestamped name (unique per run to avoid residue from failed runs) and asserts chips and rows.",
tags: [routes, runs, e2e]
resource: app/src/routes/runs/+page.svelte
timestamp: "2026-12-08T10:38:34.942Z"
---

# /runs ledger

Cross-item run overview at `/runs`, a generalization of the existing `recentRuns` join pattern. Covered by an E2E that seeds a run with a timestamped name (unique per run to avoid residue from failed runs) and asserts chips and rows.

2026-12-06 audit refinements (resource re-verified): the work-type column header reads **Type** (the rejected 'archetype' name is gone), a finished run is **passed** in both the row chips and the filter chips — one word per verdict — and the Reason cell shows a humanized line (first line of the receipt error, leading `Error: ` stripped, capped ~90 chars) with the raw string kept in the `title` attribute and on the item's page (progressive disclosure).
