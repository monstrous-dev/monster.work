---
type: Learning
title: nohup does not detach on Windows/MSYS
description: A nohup'd server died silently when its parent bash session was reaped — nohup doesn't truly detach in MSYS on Windows. Use the app's blessed detached starter `
tags: [windows, process, ops]
timestamp: "2026-12-17T08:41:35.865Z"
---

# nohup does not detach on Windows/MSYS

A nohup'd server died silently when its parent bash session was reaped — nohup doesn't truly detach in MSYS on Windows. Use the app's blessed detached starter `launch.mjs` (probes healthz, starts detached if down) instead.
