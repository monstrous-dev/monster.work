---
type: Learning
title: Stall watchdog kills live workers because liveness = stdout only
description: zeroshot.ts's stall rope (STALL_MS = 5 min) bumps last-activity only on CLI stdout. A slow model turn (large file reads) can stay stdout-silent >5 min while ali
tags: [zeroshot, watchdog, stall]
timestamp: "2026-12-17T08:41:35.818Z"
---

# Stall watchdog kills live workers because liveness = stdout only

zeroshot.ts's stall rope (STALL_MS = 5 min) bumps last-activity only on CLI stdout. A slow model turn (large file reads) can stay stdout-silent >5 min while alive; runs #9/#10 were killed mid-exploration, receipts show active 💭/🔧 output at kill time.

Fix direction: derive liveness from the cluster's own ledger mtime, lengthen rope, and render the existing per-run SSE log stream (`emitRunLog`) on the item page — visibility is a frontend gap, not missing capability.
