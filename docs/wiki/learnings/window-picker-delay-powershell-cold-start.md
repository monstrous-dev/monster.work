---
type: Learning
title: Window picker delay caused by PowerShell cold start + Add-Type
description: "The ~10s delay before the window picker appeared was caused by spawning PowerShell per click: PowerShell cold start alone measured ~4.0s, ~4.3s with `Add-Type`,"
tags: [performance, powershell, tauri]
timestamp: "2026-12-10T09:57:11.932Z"
---

# Window picker delay caused by PowerShell cold start + Add-Type

The ~10s delay before the window picker appeared was caused by spawning PowerShell per click: PowerShell cold start alone measured ~4.0s, ~4.3s with `Add-Type`, plus the C# interop compile cost — matching the observed 10s. This is per-invocation overhead, not a one-time cost.
