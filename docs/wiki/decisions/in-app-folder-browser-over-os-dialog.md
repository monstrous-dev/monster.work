---
type: Decision
title: In-app folder browser over OS dialog
description: "Folder selection in monster.work is done by an **in-app HTML folder browser**, not a native/OS directory dialog. The pattern was ported from `E:\jantje.pippeloi"
tags: [ux, architecture, file-picker]
timestamp: "2026-12-10T10:06:14.748Z"
---

# In-app folder browser over OS dialog

Folder selection in monster.work is done by an **in-app HTML folder browser**, not a native/OS directory dialog. The pattern was ported from `E:\jantje.pippeloi.nl\apps\jantje-app` (`src/lib/components/FileExplorer.svelte` + its `/api/workspace/files` route), which is likewise a plain directory listing rendered in the same window.

Implementation in monster.work: `src/lib/server/folder-browse.ts` (folders only, case-insensitive sort, absolute paths, parent + breadcrumbs, Windows drive list as root, starts at `E:\data.monster`), `GET /api/projects/browse?path=…` (read-only; 404 missing, 400 not-a-folder, 403 unreadable), and `FolderBrowser.svelte` wired into `RegisterProjectModal`.

The legacy `/api/projects/pick` + PowerShell module still exist but are no longer called on this path.
