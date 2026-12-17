---
type: Artifact
title: Durable pi-run log (v0.14.2)
description: "`/api/runs/[id]/logs` now serves pi runs the same way zeroshot-era logs were served: pirun's emit appends to a durable per-run pi log file (write side in pirun,"
tags: [run-logs, pirun, pi-runtime, release-0.14.2]
timestamp: "2026-12-17T13:54:44.810Z"
---

# Durable pi-run log (v0.14.2)

`/api/runs/[id]/logs` now serves pi runs the same way zeroshot-era logs were served: pirun's emit appends to a durable per-run pi log file (write side in pirun, shared helpers in `run-support.ts`, read side in run-logs). Shipped in 0.14.2 (commit 4cb1be3, Railway verified 14:50), completing the zeroshot→pi migration arc (0.12.0–0.14.2, zeroshot engine deleted in 0.14.0).
