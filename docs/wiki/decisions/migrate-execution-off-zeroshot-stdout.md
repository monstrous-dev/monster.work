---
type: Decision
title: Recommend migrating cluster execution off zeroshot stdout seam
description: "Three incidents (finished-run-no-exit, settled-while-done, live-runs-killed) shared one root: execution ran in a subprocess whose only signals were stdout chunks. COMPLETE — the recommendation won: every work type now walks on the embedded pi runtime (pirun.ts, session events ARE the liveness signal) and the zeroshot engine was removed outright in 0.14.0."
tags: [adr, architecture, pi, zeroshot]
status: superseded
resource: app/src/lib/server/pirun.ts
timestamp: "2026-12-17T11:46:48.864Z"
---

# Recommend migrating cluster execution off zeroshot stdout seam

Three incidents (finished-run-no-exit, settled-while-done, live-runs-killed) shared one root: execution ran in a subprocess whose only signals were stdout chunks and a post-mortem receipt. Decision: short-term fix the rope + ship the live log tail; long-term pilot migration of the `chore` work type to the embedded pi runtime (ADR-0020 pattern) behind a new ADR superseding ADR-0021. No big-bang replacement.

**Outcome (2026-12-17, 0.12.0–0.14.0):** the pilot grew into the spec-driven graph interpreter ([[graph-interpreter-is-spec-driven]]) and then the removal of the zeroshot engine entirely ([[zeroshot-engine-removal-in-0-14-0]], [[run-work-type-graphs-on-embedded-pi]]). The stdout seam no longer exists: pi runs execute in-process, their session events are bridged into the run-log SSE, and the transcript itself is the receipt (`sessionId`/`sessionFile` in the receipt). This ADR is closed as delivered.
