---
type: Concept
title: session-store.ts — shared session reader
description: "Planned small module wrapping `SessionManager.list(projectPath)` returning `SessionInfo[]` (id, name, timestamps, messageCount, firstMessage). App-created sessi"
tags: [sessions, backend]
timestamp: "2026-12-10T11:49:06.627Z"
---

# session-store.ts — shared session reader

Planned small module wrapping `SessionManager.list(projectPath)` returning `SessionInfo[]` (id, name, timestamps, messageCount, firstMessage). App-created sessions are joined on session file path/id to `direct_sessions`/work-item DB rows; terminal-created sessions appear unjoined. Live status via `fs.watch` on the encoded dir + mtime heartbeat gives an "active in last N min" badge. Also labels zeroshot worker run sessions (which already land in the project store since they spawn pi without a custom dir).
