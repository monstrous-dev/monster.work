---
type: Learning
title: "Session info endpoint lives at /api/direct/sessions/[key]"
description: "A probe guessed `/api/chat/[key]` and hit the wrong path before getting a 500 on the real route. Chat forks use the run receipt's session file with `seeded:fals"
tags: [api, endpoints]
timestamp: "2026-12-17T13:27:57.068Z"
---

# Session info endpoint lives at /api/direct/sessions/[key]

A probe guessed `/api/chat/[key]` and hit the wrong path before getting a 500 on the real route. Chat forks use the run receipt's session file with `seeded:false`; the correct info endpoint is `/api/direct/sessions/[key]`.
