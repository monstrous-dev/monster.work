---
type: Learning
title: "Windows DB wipe: kill-then-delete, rename as fallback"
description: On Windows, deleting a locked SQLite DB fails on stale handles, but renaming an open file works. Also, the live prod server itself (not just scratch servers on 
tags: [devops, windows]
timestamp: "2026-12-15T19:29:30.083Z"
---

# Windows DB wipe: kill-then-delete, rename as fallback

On Windows, deleting a locked SQLite DB fails on stale handles, but renaming an open file works. Also, the live prod server itself (not just scratch servers on other ports) holds the DB lock — correct order is kill → wipe → start. A DB-copy preview that omits the WAL file can produce misleading mapper results.
