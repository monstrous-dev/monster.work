---
type: Learning
title: Run-ledger mapping key lives in ledger first system message
description: The task store has no cluster rows — only per-agent rows. The reliable run↔ledger matcher is each ledger's first system message, which embeds the item title plu
tags: [zeroshot, backend]
timestamp: "2026-12-15T19:29:30.037Z"
---

# Run-ledger mapping key lives in ledger first system message

The task store has no cluster rows — only per-agent rows. The reliable run↔ledger matcher is each ledger's first system message, which embeds the item title plus timestamps. `settleStalledRuns` already locates the cluster ledger (branch 2) but never wrote the id back for stall-killed runs without verdict rows (branch 3); a retroactive sweep wired into settle repairs these orphans and validated 35/35 on real data.
