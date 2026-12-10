---
type: Decision
title: Compile window picker into a standalone .exe
description: Rather than invoking a PowerShell script with `Add-Type` on every click (10s window), compile the picker once into a small (~7 KB) native .exe and spawn that di
tags: [architecture, performance, picker]
resource: app/native/FolderPicker.cs
timestamp: "2026-12-10T09:57:11.953Z"
---

# Compile window picker into a standalone .exe

Rather than invoking a PowerShell script with `Add-Type` on every click (10s window), compile the picker once into a small (~7 KB) native .exe and spawn that directly — matching the instant behavior of the native Tauri call in `E:\data.monster`.
