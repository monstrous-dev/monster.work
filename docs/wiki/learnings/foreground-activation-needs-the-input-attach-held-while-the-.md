---
type: Learning
title: Foreground activation needs the input attach held while the dialog is created
description: To bring the native dialog in front of the browser, the input attach to the foreground thread must stay in place while the dialog window is being created. Relea
tags: [windows, win32, folder-picker]
timestamp: "2026-12-10T10:18:11.919Z"
---

# Foreground activation needs the input attach held while the dialog is created

To bring the native dialog in front of the browser, the input attach to the foreground thread must stay in place while the dialog window is being created. Releasing it before `Show` loses activation. The fix releases the attach from a timer after the dialog appears.

Windows also remembers dialog size separately for each app, so FolderPicker's dialog size can differ from data.monster's until the user resizes it once.
