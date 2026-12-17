---
type: Decision
title: Graph interpreter will be spec-driven, not seed-shaped
description: The pi runtime's graph walker reads the `GraphSpec` via `graphForRun(item)` at run time, so any graph authored/edited at `/work-types` is auto-picked up — no pe
tags: [pi-runtime, architecture]
resource: app/src/lib/server/pirun-graph.ts
timestamp: "2026-12-17T11:46:48.864Z"
---

# Graph interpreter will be spec-driven, not seed-shaped

The pi runtime's graph walker reads the `GraphSpec` via `graphForRun(item)` at run time, so any graph authored/edited at `/work-types` is auto-picked up — no per-graph code changes. General walk semantics: entry = node with no incoming edges; unlabeled out-edges fan out in parallel via `Promise.all`; multi-in-edge nodes join on all predecessors; reject cycles bounded by `maxRepairLoops` then force-advance (human approval is the safety net).

Estimate ~200 lines on top of `pirun.ts`; validation remains the gate keeping authored graphs executable.
