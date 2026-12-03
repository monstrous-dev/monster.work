---
type: Learning
title: node-adapter build tail can show stale/interleaved output
description: Tailing a long build can catch interleaved or stale lines that look like crashes; the adapter-node build actually passes clean (`✓ built in 4.58s`, `✔ done`). T
tags: [build, adapter-node]
timestamp: "2026-12-03T15:05:32.954Z"
---

# node-adapter build tail can show stale/interleaved output

Tailing a long build can catch interleaved or stale lines that look like crashes; the adapter-node build actually passes clean (`✓ built in 4.58s`, `✔ done`). The `node:sqlite` external note is an expected builtin-resolution warning — verify by re-running alone before diagnosing.
