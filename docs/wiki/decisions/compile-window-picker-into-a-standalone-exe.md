---
type: Decision
title: Compile window picker into a standalone .exe
description: Rather than invoking a PowerShell script with `Add-Type` on every click (10s window), compile the picker once into a small (~7 KB) native .exe and spawn that di
tags: [architecture, performance, picker]
resource: app/native/FolderPicker.cs
timestamp: "2026-12-11T10:55:22.504Z"
---

# Compile window picker into a standalone .exe

Rather than invoking a PowerShell script with `Add-Type` on every click (10s window), compile the picker once into a small native .exe and spawn that directly — matching the instant behavior of the native Tauri call in `E:\data.monster`. Refreshed 2026-12-11 against the shipped `native/FolderPicker.cs`: the exe is built with the **csc.exe every Windows ships** (.NET Framework 4), cached at `~/.monster.work/bin/FolderPicker.exe` (~6.5 KB), warmed by the postbuild step and recompiled lazily on first use — a click costs a process spawn (~50 ms), not PowerShell's 4 s cold start plus an in-process compile. Current state and fallback: [[folder-picker-native-folderpicker-exe]].
