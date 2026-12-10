---
type: Rule
title: One-writer rule for shared session JSONL files
description: Session files are append-only JSONL trees; a terminal and an in-process app session appending to the same file concurrently will branch/garble each other. Appli
tags: [sessions, concurrency]
timestamp: "2026-12-10T11:49:06.607Z"
---

# One-writer rule for shared session JSONL files

Session files are append-only JSONL trees; a terminal and an in-process app session appending to the same file concurrently will branch/garble each other. Applies to monster.work's shared session store: whoever holds the session exclusively writes it; the app disposes idle sessions and reopens lazily via `SessionManager.open` (which re-reads the file, picking up terminal turns). Consider stale-mtime warnings when the file changed while the app's copy was idle.
