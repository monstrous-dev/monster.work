---
type: Decision
title: Folder picker uses IFileDialog/FOS_PICKFOLDERS, not legacy tree dialog
description: "Projects → New project → Browse… uses the modern Windows Explorer-style picker: `IFileDialog` with `FOS_PICKFOLDERS` (address bar, nav pane, search, "New folder"
tags: [picker, windows, com, frontend]
resource: app/native/FolderPicker.cs
timestamp: "2026-12-10T09:28:06.551Z"
---

# Folder picker uses IFileDialog/FOS_PICKFOLDERS, not legacy tree dialog

Projects → New project → Browse… uses the modern Windows Explorer-style picker: `IFileDialog` with `FOS_PICKFOLDERS` (address bar, nav pane, search, "New folder"), driven from a topmost owner window so it can't open behind the browser. The legacy tree dialog is kept only as a fallback if the modern COM dialog fails to load on an odd machine.

Do not swap this back to `SHBrowseForFolder`-style dialogs for "simplicity" — the user explicitly rejected the legacy tree UI.
