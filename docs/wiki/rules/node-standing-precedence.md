---
type: Rule
title: "Node standing precedence: active > to do > delivered > untouched"
description: When collapsing the work attached to a composition node into a single standing state, use the precedence **active > to do > delivered > untouched**, with `propo
tags: [composition, standing, heuristic]
timestamp: "2026-12-15T10:03:53.421Z"
---

# Node standing precedence: active > to do > delivered > untouched

When collapsing the work attached to a composition node into a single standing state, use the precedence **active > to do > delivered > untouched**, with `proposed` reserved for ghost nodes created by a pending composition delta.

Rationale: the single shade needs to answer "is anything moving right now", so running/queued work dominates open work, which dominates completed work, which dominates never-attached. The nuance is not lost because node labels carry the per-state counts (e.g. partial delivery plus active work still reads as `active` but shows the done count alongside). Applies anywhere node standing is derived or rendered — map shading, rollups, filters.
