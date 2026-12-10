---
type: Learning
title: Killing FolderPicker looked like a crash and triggered a ghost PowerShell dialog
description: The server used to fall back to the PowerShell picker whenever the native picker exited abnormally. During testing, force-stopping the FolderPicker process coun
tags: [folder-picker, gotcha, testing]
timestamp: "2026-12-10T10:18:11.884Z"
---

# Killing FolderPicker looked like a crash and triggered a ghost PowerShell dialog

The server used to fall back to the PowerShell picker whenever the native picker exited abnormally. During testing, force-stopping the FolderPicker process counted as a crash. The server then opened a second, different-looking PowerShell dialog ("Pick the project folder", with a lowercase "Select folder" button).

The fallback now fires only when the native picker fails to start. When testing, close the dialog by stopping that FolderPicker PID only, then check that no stray picker processes are left behind.
