---
type: Learning
title: probeVersion test flake under parallel runs
description: "`capabilities.test.ts`'s `probeVersion` (real-spawn probe) intermittently times out when the full suite runs in parallel, even on trees the change doesn't touch"
tags: [testing, flaky-tests]
timestamp: "2026-12-21T11:51:17.562Z"
---

# probeVersion test flake under parallel runs

`capabilities.test.ts`'s `probeVersion` (real-spawn probe) intermittently times out when the full suite runs in parallel, even on trees the change doesn't touch. It passes when the file is run in isolation. When the gate reports exactly this single failure, re-run `capabilities.test.ts` alone before treating it as a regression.
