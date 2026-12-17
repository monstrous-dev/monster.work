---
type: Decision
title: "Run observability: per-run tokens, log tail, receipt artifact"
description: "The DX-bar observability round, updated for 0.14.x: run-telemetry died with the zeroshot engine — per-run usage now reads the receipt's stamped telemetryUsage via receipt.ts. run-logs.ts serves the /logs tail for BOTH eras (pi runs read the durable run-<id>.pilog.txt, 0.14.2; legacy zeroshot runs read their ledger); run-artifact.ts still serves the receipt artifact. Never spawning any CLI; a capture miss degrades, it does not fail the run."
tags: [monster.work, observability, telemetry, runs, pi]
status: accepted
resource: app/src/lib/server/run-logs.ts
timestamp: "2026-12-10T08:39:44.428Z"
---

# Run observability: per-run tokens, log tail, receipt artifact

The DX-bar observability round (2026-12-10, AC1–AC4), since reshaped by the engine removal
(0.14.0, [[zeroshot-engine-removal-in-0-14-0]]): every answer lives in the app's own records
(the item's run dir and the ledger) — the modules are read-only, never spawn a CLI, and never
throw (a capture miss degrades, it does not fail the run). Diagnosing a failed run must not
need a model call.

## Usage now reads the receipt (run-telemetry.ts removed)

`run-telemetry.ts` — the zeroshot-ledger AGENT_OUTPUT aggregator that wrote corrected
telemetry files beside zeroshot's all-zero artifacts — is **gone with the engine**. What
survived: `RunUsage` and the receipt's stamped `telemetryUsage` field; `receipt.ts` reads it
tolerantly (`receiptUsage`) for the ledger's Tokens column (`workitems.ts` `toRun`). Receipts
stamped in the zeroshot era keep their numbers; runs that never got a stamp show no usage.
Pi runs' receipts carry the same field (types.ts) plus the pi-era additions
`sessionId`/`sessionFile`/`engine` — the transcript is the record now.

## run-logs.ts — the log tail, both eras

`GET /api/runs/[id]/logs?tail=N` serves the worker log whichever engine ran. **Pi runs** (the
engine since 0.14.0) read the durable pi log first — `run-<id>.pilog.txt` beside the spec and
receipt (`piRunLogPath` from `run-support.ts`; session-event lines appended during the run,
0.14.2). **Legacy zeroshot runs** boil the run ledger's message stream down to one line per
worker action (tool calls and results; token deltas and thinking noise skipped) or fall back to
a plain-text `~/.zeroshot/<runId>.log` when the ledger is gone. `tail` defaults to 60 and
clamps to [1, 500]; unknown row → 404, no engine record at all → 409 ("this run has no engine
record to read logs from" — true for pi runs that predate the pilog file), malformed tail →
400 — every response decided without touching SvelteKit (unit-testable). A read-only SQLite
open cannot contend with a live run.

## run-artifact.ts — the receipt artifact on disk

`GET /api/runs/<id>/receipt` serves the run's receipt artifact
(`items/<publicId>/run-<rowId>.*.json`) as written — pretty-printed when it parses. For zeroshot
runs that is the zsresult; for pi runs it is the receipt the walker settled (summary, outcome,
sessionId/sessionFile). The ledger stores a copy, but the artifact is the ground truth a person
opens when a run fails. Ledger copy as fallback; 404 when neither exists.

## Ledger and UI

- `RunSummary` gains `usage: RunUsage | null` and `artifactPath: string | null`; `toRun` gets the
  item's publicId through joins (getRun / listAllRuns / listRunsForItem join work_items — the runs
  table itself does not know it).
- `format.ts`: `fmtTokens` ("19.5k", "1.2m"), `fmtCost` ("$0.0030" below a cent), `usageCell`
  ("19.5k in / 3.2k out · $0.0030"); the receipt's readable block gains Diagnostic + Usage rows.
- `/runs` ledger: a Tokens column (title carries the exact input/output/cost breakdown and
  source); a failed run's row expands to `FailureEvidence.svelte` — outcome/code/retryable, the
  diagnostic, the COMPLETE summary text (never cut mid-stack) and the artifact link. The same
  component renders on the item's outcome card.

Related: [[settle-contract-marks-success-runs-failed]] (the warning a pass-with-warning verdict
carries), [[zeroshot-native-thin-manager-for-monster-work]] (ADR-0021, the run ledger — engine
gone, ledger stays).
