---
type: Learning
title: Pi engine dispatch and receipt semantics in pirun.ts
description: "Chore work items now run as real pi sessions via `pirun.ts` (332 lines): settle time counts from the session's own turn end, and the run receipt carries `sessio"
tags: [engine, pi, runs]
timestamp: "2026-12-17T09:23:10.116Z"
---

# Pi engine dispatch and receipt semantics in pirun.ts

Chore work items now run as real pi sessions via `pirun.ts` (332 lines): settle time counts from the session's own turn end, and the run receipt carries `sessionId` + `sessionFile` — the transcript file itself is treated as the receipt. Timeout is implemented via cancel/abort, and the spec is composed identically to zeroshot runs (shared `composeSpec`, workbench tool allowlist).
