---
type: Learning
title: Boot-time chunk preload immunizes server against build races
description: Route chunks are now preloaded at server boot, so later builds racing the live server no longer corrupt routes (the cause of 'Failed to fetch' dead buttons on s
tags: [frontend, routing]
timestamp: "2026-12-17T15:12:23.394Z"
---

# Boot-time chunk preload immunizes server against build races

Route chunks are now preloaded at server boot, so later builds racing the live server no longer corrupt routes (the cause of 'Failed to fetch' dead buttons on session surfaces).
