---
type: Decision
title: Folder picker uses a native compiled FolderPicker.exe, with PowerShell only as a last resort
description: The New-project **Browse…** button calls `/api/projects/pick`. That endpoint launches a small native program built from `app/native/FolderPicker.cs`. The progra
tags: [folder-picker, windows, native, projects]
resource: app/native/FolderPicker.cs
timestamp: "2026-12-15T15:46:42.463Z"
---

# Folder picker uses a native compiled FolderPicker.exe, with PowerShell only as a last resort

The New-project **Browse…** button calls `/api/projects/pick`. That endpoint launches a small native program built from `app/native/FolderPicker.cs`. The program calls the Windows folder dialog directly, the same way Tauri's dialog plugin does for data.monster. The title and button use Windows' own "Select Folder" wording. The dialog is owned by the browser window that was clicked and centred over it.

The exe is compiled with the C# compiler that ships with Windows into `~/.monster.work/bin/FolderPicker.exe`. Postbuild does a warm compile so the first click is instant. Opening went from about 10 s to about 0.8 s.

The in-app folder browser built earlier was removed, so only one picker exists. The PowerShell picker remains as a fallback, but only when the native exe cannot be compiled or started — or when it crashes within the first 3 seconds (0.9.1: a crash that fast happened before any dialog could open, e.g. the console-less `Console.OutputEncoding` blow-up; the exe now writes its result as UTF-8 straight onto the stdout pipe). A slow failure means a dialog was on screen, so the error is reported instead of opening a second, ghost picker.
