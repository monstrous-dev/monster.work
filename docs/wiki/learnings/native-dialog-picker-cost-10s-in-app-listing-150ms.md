---
type: Learning
title: Native-dialog picker cost ~10s, in-app listing ~150ms
description: "Measured on Windows: PowerShell cold start 4.0 s, PowerShell + `Add-Type` compile 4.3 s, and the old picker additionally compiled COM interop in-process before "
tags: [performance, windows, file-picker]
timestamp: "2026-12-10T10:06:14.776Z"
---

# Native-dialog picker cost ~10s, in-app listing ~150ms

Measured on Windows: PowerShell cold start 4.0 s, PowerShell + `Add-Type` compile 4.3 s, and the old picker additionally compiled COM interop in-process before `IFileDialog` could be constructed — ~10 s per click, and it opened a second window.

The in-app replacement measures 134 / 191 / 168 ms per directory listing. Any future 'shell out to a native helper' proposal in this app should be benchmarked against this delta first.
