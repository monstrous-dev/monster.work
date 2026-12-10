---
type: Learning
title: "Telemetry gaps: zero tokens counted, receipts truncated"
description: "Run telemetry showed 4631 messages but zero tokens/cost counted — now fixed: run-telemetry.ts aggregates the run ledger's pi event stream into real per-run totals stamped into the receipt, and failed runs render their full evidence with artifact/log endpoints."
tags: [telemetry]
timestamp: "2026-12-10T07:27:26.134Z"
---

# Telemetry gaps: zero tokens counted, receipts truncated

Run telemetry showed 4631 messages but zero tokens/cost counted. Run receipts truncate summaries mid-stack; full failure diagnosis requires the Chief's run-logs SSE stream or agent trace DBs (e.g. `~/.zeroshot/silent-river-39.db`). Six friction refactors were filed against monster.work itself.

## Fixed (2026-12-10 — the observability round)

Both gaps are closed by [[run-observability-per-run-tokens-logs-artifact]]: `run-telemetry.ts`
aggregates the run ledger's AGENT_OUTPUT pi-event stream into real per-run token/cost totals and
stamps them into the receipt (`telemetryUsage`, with a corrected telemetry file written beside
zeroshot's all-zero artifact); the `/runs` ledger shows a Tokens column. Failed runs now render
`FailureEvidence.svelte` — outcome/code/retryable, the diagnostic and the COMPLETE summary text —
and `GET /api/runs/<id>/receipt` serves the zsresult artifact, `GET /api/runs/[id]/logs?tail=N`
the worker log tail, so the Chief's SSE stream is no longer the only way to see what happened.
