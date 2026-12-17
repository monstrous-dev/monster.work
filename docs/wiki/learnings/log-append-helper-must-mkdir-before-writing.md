---
type: Learning
title: Log-append helper must mkdir before writing
description: "The pirun emit helper appended to a per-run pi log file and silently swallowed ENOENT when the item directory didn't exist (as in test fixtures). Fix: the helpe"
tags: [logging, pirun, testing]
timestamp: "2026-12-17T13:54:44.509Z"
---

# Log-append helper must mkdir before writing

The pirun emit helper appended to a per-run pi log file and silently swallowed ENOENT when the item directory didn't exist (as in test fixtures). Fix: the helper now `mkdir`s the parent before appending. In production this is bulletproofing; in tests it's correctness — the write succeeded in appearance but never landed.
