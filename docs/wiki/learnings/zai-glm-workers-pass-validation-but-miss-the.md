---
type: Learning
title: zai/glm workers pass validation but miss the settlement JSON — runs record failed, items still deliver
description: "End-to-end dogfood day (2026-12-15, four items against a static site): the pattern that dominated every run."
tags: [zeroshot, settlement, stall-detector, provider-hang, dogfooding]
timestamp: "2026-12-15T15:54:22.705Z"
---

# zai/glm workers pass validation but miss the settlement JSON — runs record failed, items still deliver

End-to-end dogfood day (2026-12-15, four items against a static site): the pattern that dominated every run.

## The pattern
zeroshot clusters on provider pi/zai (glm-5.3-flash) reliably complete the WORK and the validator approves (`"approved": true, "errors": []`), but the worker's FINAL message chronically misses the closing JSON settlement block the profile's output schema demands. zeroshot then marks `task_failure` / "Agent worker output missing required JSON block" (run 38) or the CLI just never settles (runs 40/42). monster.work records the run row `failed` — yet the settlement contract classifies verified-but-unsettleable work as pass-with-warning: leave-local items auto-closed to done, push items sat at review with an honest recap. The runs ledger therefore tells a pessimistic story about work that actually shipped.

## The other killer: provider hangs
The bug-fix profile's investigator agent hung 3/3 times on its FIRST model call: ledger shows `message_start` with empty assistant content, then zero streaming deltas for 5+ minutes. The 5-minute stall detector stops the run (correctly per its contract); nothing retries by design. Also stall-killed once: a worker writing one huge file silently (run 39, live-demo.html). Steering notes that prevent both: demand small incremental writes with output between steps, and repeat that the FINAL message must emit the settlement JSON.

## What to know
- A run row only gets `runId` (zeroshot id) when the CLI settles normally and writes its zsresult. Stall-killed/exit-killed runs leave runId NULL → their transcripts are unreachable everywhere (/session, /logs, POST /api/runs/[id]/terminal all 409) even though zeroshot's own ~/.zeroshot/<runId>.db ledgers exist on disk unmatched. Closing that gap would need resolving the zeroshot id from the receipt or by matching ledgers to runs by time+task name.
- Operator recovery loop that worked: POST /api/items/[id]/note with specific instructions, then POST /api/items/[id]/run. A note naming the exact commands (no npx probing) is what makes retries converge.
- Delivery gate: `push` requires upstream tracking (git branch -u) — first-time repos fail the push with the reason stamped on the item; a second approve after the operator fix delivers cleanly.
