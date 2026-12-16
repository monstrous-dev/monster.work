---
type: Learning
title: Receipt-settled runs never get runId on their ledger row
description: Run rows only receive a `runId` when the CLI settles normally (zsresult written). Runs that end via the stall/verify path settle from the receipt artifact inste
tags: [runs, zeroshot, ledger]
timestamp: "2026-12-15T15:57:31.504Z"
---

# Receipt-settled runs never get runId on their ledger row

Run rows only receive a `runId` when the CLI settles normally (zsresult written). Runs that end via the stall/verify path settle from the receipt artifact instead, so their rows lack `runId` even though the zeroshot ledger holds it — endpoints like the new terminal route (and `/session`, `/logs`) 409 for them. Any endpoint keyed on runId must handle receipt-only rows or read the receipt artifact.
