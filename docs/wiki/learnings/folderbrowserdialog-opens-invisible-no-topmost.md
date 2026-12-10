---
type: Learning
title: Windows FolderBrowserDialog opens invisible without a topmost owner
description: The native folder picker was not failing to launch — the PowerShell process sat blocked inside `ShowDialog` for the full timeout because the dialog rendered **b
tags: [windows, powershell, folder-picker, ui]
timestamp: "2026-12-10T09:03:14.840Z"
---

# Windows FolderBrowserDialog opens invisible without a topmost owner

The native folder picker was not failing to launch — the PowerShell process sat blocked inside `ShowDialog` for the full timeout because the dialog rendered **behind** the browser. With no owner window and no foreground rights, Windows created the dialog but nothing visible appeared, making the Browse button look dead.

The fix: create an invisible 1×1 topmost owner form (centred, no taskbar entry), `Show()` + activate it, then call `ShowDialog($owner)`. A topmost owner is what forces Windows to bring the native dialog to the foreground. Also add `EnableVisualStyles` for the modern control look.

Consequence for UX: any native-dialog launcher should give immediate button feedback (`Dialog open…` + a status line pointing at the taskbar), since a merely-unfocused dialog is otherwise indistinguishable from a broken button.
