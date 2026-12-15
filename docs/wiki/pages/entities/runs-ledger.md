---
type: Entity
title: /runs ledger
description: "Cross-item run overview at `/runs` — since 0.6.0 every row is ONE line: failure evidence, full reasons, worker logs and the receipt artifact live in a collapsed accordion drawer per run (chevron on the run number), linked to the raw `/session/<publicId>` transcript. Covered by an E2E that seeds a run with a timestamped name (unique per run to avoid residue from failed runs) and asserts chips and rows.",
tags: [routes, runs, e2e]
resource: app/src/routes/runs/+page.svelte
timestamp: "2026-12-10T14:40:00.000Z"
---

# /runs ledger

Cross-item run overview at `/runs`, a generalization of the existing `recentRuns` join pattern. Covered by an E2E that seeds a run with a timestamped name (unique per run to avoid residue from failed runs) and asserts chips and rows.

2026-12-06 audit refinements (resource re-verified): the work-type column header reads **Type** (the rejected 'archetype' name is gone), a finished run is **passed** in both the row chips and the filter chips — one word per verdict — and the Reason cell shows a humanized line (first line of the receipt error, leading `Error: ` stripped, capped ~90 chars) with the raw string kept in the `title` attribute and on the item's page (progressive disclosure).

0.6.0 tidying (2026-12-10): every row stays one line, always — the drawer (an accordion opened by the chevron on the run number) holds the failure evidence in full, the plain reason, the worker-log tail, the zsresult receipt artifact (served read-only from zeroshot's own records) and the **Raw session** link to `/session/<publicId>?run=<id>`, the run's messages from zeroshot's message ledger rendered as a chat window. The status filter pills (`.run-chip`) keep their shape — a filter is a chip, not a tab ([[chips-are-filters-tabs-are-navigation]]).

0.6.0 tidied ledger (2026-12-10, resource re-verified): every row is **one line, always** — failure evidence, the full reason, the worker-log tail (`GET /api/runs/<id>/logs?tail=N`, lazily fetched) and the zsresult receipt artifact moved into a **collapsed accordion drawer per run** (chevron on the run number). The drawer links the run's raw session transcript at `/session/<publicId>` (see [[raw-session-page-session-publicid]]), which renders the run's messages from zeroshot's own ledger as a chat window — worker text and tool calls in order, stream noise skipped.
