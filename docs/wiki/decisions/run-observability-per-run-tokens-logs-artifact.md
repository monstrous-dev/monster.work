---
type: Decision
title: "Run observability: per-run tokens, log tail, receipt artifact"
description: "The DX-bar observability round: three read-only modules (run-telemetry, run-logs, run-artifact) serve a run's real token/cost spend, its worker log tail and its zsresult receipt artifact from zeroshot's own records — never spawning the CLI; the /runs ledger gains a Tokens column and failed runs render their full evidence."
tags: [monster.work, observability, telemetry, runs, zeroshot]
status: accepted
resource: app/src/lib/server/run-telemetry.ts
timestamp: "2026-12-10T08:39:44.428Z"
---

# Run observability: per-run tokens, log tail, receipt artifact

The DX-bar observability round (2026-12-10, AC1–AC4). Every answer lives in zeroshot's own
records under `~/.zeroshot` (and the item's run dir) — the three new modules are read-only,
never spawn the CLI, and never throw (a capture miss degrades, it does not fail the run).
Diagnosing a failed run must not need a model call.

## run-telemetry.ts — real tokens and cost per run

zeroshot's telemetry artifact (`run-N.zsresult.json.telemetry.json`, schema
`zeroshot-benchmark-telemetry/v1`) only publishes TOKEN_USAGE on the task-completed path, so a
failed or settlement-missed cluster reports every counter zero (run 21: 4631 messages, 0 tokens,
$0), and the workers' pi sessions run `--no-session` so there are no session JSONLs either. The
durable record of what the models actually spent **is the run ledger's AGENT_OUTPUT stream**
(`~/.zeroshot/<runId>.db`): every pi `message_update` carries that message's usage
`{input, output, cacheRead, cacheWrite, cost.total}`.

`collectRunTelemetry` aggregates that stream into per-run totals, writes a **corrected telemetry
file beside** zeroshot's all-zero artifact (schema `monster-run-telemetry/v1`; zeroshot's own file
is never overwritten), and `withTelemetryUsage` stamps the numbers into the receipt
(`telemetryUsage`) before the outcome settles — verdict folds (error/warning) ride on top, never
lost. `RunUsage` (types.ts) carries `source: 'zeroshot-artifact' | 'ledger-events'` plus the
corrected `artifact` path, because provenance is what makes the numbers trustworthy.

## run-logs.ts — the worker log tail

`GET /api/runs/[id]/logs?tail=N` boils the run ledger's message stream down to one line per
worker action (tool calls and results; token deltas and thinking noise skipped). When the ledger
is gone (old runs, cleanup) a plain-text `~/.zeroshot/<runId>.log` is read instead. `tail`
defaults to 60 and clamps to [1, 500]; unknown row/records → 404, no zeroshot run id → 409,
malformed tail → 400 — every response decided without touching SvelteKit (unit-testable); the
route adapter adds one guard of its own: a ledger row id that is not a positive integer 404s
before run-logs is consulted. A
read-only SQLite open cannot contend with a live cluster.

## run-artifact.ts — the receipt artifact on disk

`GET /api/runs/<id>/receipt` serves the run's zsresult receipt artifact
(`items/<publicId>/run-<rowId>.zsresult.json`) exactly as zeroshot wrote it, pretty-printed when
it parses. The ledger stores a copy, but the artifact is the ground truth a person opens when a
run fails (run 21: the real `structured_output_invalid` code lived only in this file). Ledger
copy as fallback; 404 when neither exists.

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
carries), [[zeroshot-native-thin-manager-for-monster-work]] (ADR-0021, the run ledger).
