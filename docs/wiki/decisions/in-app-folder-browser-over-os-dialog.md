---
type: Decision
title: In-app folder browser over OS dialog
description: "SUPERSEDED same day (2026-12-10): an in-app HTML folder browser replaced the 10 s OS dialog for a few hours, then lost to the native FolderPicker.exe dialog — the current picker is [[folder-picker-native-folderpicker-exe]]. Kept as history."
tags: [ux, architecture, file-picker, superseded]
timestamp: "2026-12-10T11:10:00.000Z"
---

# In-app folder browser over OS dialog (superseded same day)

**Superseded 2026-12-10, hours after it shipped.** The in-app HTML folder browser was the answer to "the OS dialog takes 10 s"; the same morning the native compiled dialog ([FolderPicker.exe](folder-picker-native-folderpicker-exe.md)) delivered the exact data.monster picker in ~0.5 s and won. Its implementation is gone from the codebase (`folder-browse.ts`, `GET /api/projects/browse`, `FolderBrowser.svelte` all removed); only this decision and the history below remain.

## What it was (for the record)

Folder selection was done by an **in-app HTML folder browser**, not a native/OS directory dialog — the pattern ported from `E:\jantje.pippeloi.nl\apps\jantje-app` (`FileExplorer.svelte` + its `/api/workspace/files` route), likewise a plain directory listing rendered in the same window: one window, no separate OS dialog, ~150 ms.

Implementation in monster.work (removed with the supersession): `src/lib/server/folder-browse.ts`, `GET /api/projects/browse?path=…` (read-only), and `FolderBrowser.svelte` wired into `RegisterProjectModal`.

## Why it lost

The person's actual want was "the exact dialog data.monster shows" — Windows' own Select Folder dialog — not a look-alike inside the page. The cold-start cost that motivated the browser (4 s PowerShell + COM interop) was fixed at the root by compiling FolderPicker.cs once into a native exe, which also restored the address bar, nav pane and search a browser view could never offer.
