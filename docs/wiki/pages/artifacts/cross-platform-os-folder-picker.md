---
type: Artifact
title: Cross-platform OS folder picker
description: "A `Browse…` button next to the Folder input opens the OS folder explorer on the user's machine: Windows `FolderBrowserDialog`, macOS `choose folder`, Linux `zen"
tags: [folder-picker, frontend, e2e]
timestamp: "2026-12-05T13:13:05.722Z"
---

# Cross-platform OS folder picker

A `Browse…` button next to the Folder input opens the OS folder explorer on the user's machine: Windows `FolderBrowserDialog`, macOS `choose folder`, Linux `zenity`. Picking a folder fills the path and auto-names the project; cancelling changes nothing; missing picker yields an honest 'type the path' message.

E2E tests mock the dialog route so CI never pops real windows.
