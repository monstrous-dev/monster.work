---
type: Rule
title: Gate every new run-spawn path on the shared run-limits predicate
description: "When adding anything that can start a run (route, cron, queue worker, script), call the shared `run-limits` check rather than inventing local slot logic — enforcement drifts when the rule lives in only one caller."
tags: [convention, concurrency]
timestamp: "2026-12-10T07:44:11.473Z"
---

# Gate every new run-spawn path on the shared run-limits predicate

When adding anything that can start a run (route, cron, queue worker, script), call the shared `run-limits` check rather than inventing local slot logic. The processor/manual-route split is the cautionary example: enforcement drifted because the rule lived in only one caller.

Also: default the cap to 1 because a run owns the working tree — two runs on the same tree can overwrite each other and fail together.
