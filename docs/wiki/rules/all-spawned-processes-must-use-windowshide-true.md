---
type: Rule
title: "All spawned processes must use windowsHide: true"
description: Per user request, the app must never show OS terminal/console windows. Every process spawn (capabilities probes, git commands, dev servers, folder-picker, launc
tags: [windows, spawn, ui]
timestamp: "2026-12-17T10:57:05.640Z"
---

# All spawned processes must use windowsHide: true

Per user request, the app must never show OS terminal/console windows. Every process spawn (capabilities probes, git commands, dev servers, folder-picker, launcher, scripts) must use `windowsHide: true` so Windows never flashes a console. When adding any new spawn site, verify this flag is set. Also, no new features may intentionally open external terminal windows — sessions open in-app via Chat only.
