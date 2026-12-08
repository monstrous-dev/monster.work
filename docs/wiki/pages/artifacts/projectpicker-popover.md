---
type: Artifact
title: ProjectPicker popover
description: Popover opened when switching to Direct mode with no project selected. Autofocused search-ahead box (filters name+path, Enter picks first match, Escape/click-ou
tags: [frontend, direct-mode]
timestamp: "2026-12-08T13:54:59.123Z"
---

# ProjectPicker popover

Popover opened when switching to Direct mode with no project selected. Autofocused search-ahead box (filters name+path, Enter picks first match, Escape/click-outside closes), chips for the 10 most recent projects ordered by last ledger activity (name shown with folder path), and a bottom "Browse for a new folder…" row that uses the OS folder picker, registers the folder as a new project (folder name = project name), and starts the session. Filter logic is pure `picker.ts` with tests for recency order, query matching, the 10-cap, and folder naming.
