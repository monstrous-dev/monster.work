---
type: Decision
title: Folder picker uses IFileDialog/FOS_PICKFOLDERS, not legacy tree dialog
description: "Projects → New project → Browse… uses the modern Windows Explorer-style picker: IFileOpenDialog (the IFileDialog family) with FOS_PICKFOLDERS — rfd's exact option set, no custom title or button label (Windows says Select Folder), owned by the foreground browser window. The compiled FolderPicker.exe makes only modern calls; the legacy tree dialog survives only in the PowerShell last-resort script.",
tags: [picker, windows, com, frontend]
resource: app/native/FolderPicker.cs
timestamp: "2026-12-17T11:46:48.864Z"
---

# Folder picker uses IFileDialog/FOS_PICKFOLDERS, not legacy tree dialog

Projects → New project → Browse… uses the modern Windows Explorer-style picker: `IFileOpenDialog` (the `IFileDialog` family) with `FOS_PICKFOLDERS` (address bar, nav pane, search, "New folder"), no custom title or button label (Windows says "Select Folder"), and the foreground browser window passed as owner so it opens on top and modal. Refreshed 2026-12-11 against the shipped `native/FolderPicker.cs`: the option set is exactly rfd's (`PICKFOLDERS | FORCEFILESYSTEM | PATHMUSTEXIST`), and the compiled picker makes **only** modern calls — the legacy `SHBrowseForFolder`-style tree dialog survives solely inside the PowerShell last-resort script in `folder-picker.ts` ([[folder-picker-native-folderpicker-exe]]).

Do not swap this back to `SHBrowseForFolder`-style dialogs for "simplicity" — the user explicitly rejected the legacy tree UI.
