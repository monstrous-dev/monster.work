---
type: Learning
title: Vision reads depend on the same provider as chat, so a provider stall blinds screenshots
description: The vision agent routes go through the same provider as normal chat (`zai/glm-5.3-flash`). When that provider stalls, image routes return nothing — there is no 
tags: [tooling, vision, debugging]
timestamp: "2026-12-10T09:45:54.266Z"
---

# Vision reads depend on the same provider as chat, so a provider stall blinds screenshots

The vision agent routes go through the same provider as normal chat (`zai/glm-5.3-flash`). When that provider stalls, image routes return nothing — there is no separate fallback, so a pasted screenshot is simply unreadable rather than erroring.

When that happens, don't retry the image: pivot to server-side evidence (logs, endpoint probes) to infer what the user was seeing. In this turn the stalled image read hid a real 500 on `OPTIONS /api/settings`, found only in server logs.
