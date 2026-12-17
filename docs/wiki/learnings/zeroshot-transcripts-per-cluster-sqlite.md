---
type: Learning
title: Zeroshot transcripts live in its own per-cluster SQLite
description: "The only record of zeroshot graph runs is in `~/.zeroshot/<cluster>.db` (a `messages` table; run #9 has 519 rows), which the `/session` page already renders. Li"
tags: [zeroshot, sessions]
timestamp: "2026-12-17T08:56:41.427Z"
---

# Zeroshot transcripts live in its own per-cluster SQLite

The only record of zeroshot graph runs is in `~/.zeroshot/<cluster>.db` (a `messages` table; run #9 has 519 rows), which the `/session` page already renders. Live visibility and resume are structurally impossible via zeroshot — the app's Terminal/Chat buttons can't resolve anything for those runs.
