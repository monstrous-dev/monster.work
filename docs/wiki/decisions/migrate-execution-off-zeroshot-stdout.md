---
type: Decision
title: Recommend migrating cluster execution off zeroshot stdout seam
description: "Three incidents (finished-run-no-exit, settled-while-done, live-runs-killed) share one root: execution runs in a subprocess whose only signals are stdout chunks"
tags: [adr, architecture, pi, zeroshot]
resource: app/src/lib/server/zeroshot.ts
timestamp: "2026-12-17T11:46:48.864Z"
---

# Recommend migrating cluster execution off zeroshot stdout seam

Three incidents (finished-run-no-exit, settled-while-done, live-runs-killed) share one root: execution runs in a subprocess whose only signals are stdout chunks and a post-mortem receipt. Decision: short-term fix the rope + ship the live log tail; long-term pilot migration of the `chore` work type to the embedded pi runtime (ADR-0020 pattern) behind a new ADR superseding ADR-0021. No big-bang replacement.
