---
type: Learning
title: Chief auto-resurrection re-dispatches stale items destructively
description: "The `chief_check` tool auto-starts chief, and chief's own processor re-dispatched already-done items as zeroshot runs against `E:/monster.work/app` — overwritin"
tags: [chief, background-processor, gotcha]
timestamp: "2026-12-03T21:12:48.019Z"
---

# Chief auto-resurrection re-dispatches stale items destructively

The `chief_check` tool auto-starts chief, and chief's own processor re-dispatched already-done items as zeroshot runs against `E:/monster.work/app` — overwriting `build/` under the live server and editing 7 committed files (restored). It retains ~9 stale open items and will repeat this on next resurrection. Mitigation pending: drop stale items or disable auto-start.
