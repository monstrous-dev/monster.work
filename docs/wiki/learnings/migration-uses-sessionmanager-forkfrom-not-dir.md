---
type: Learning
title: Migration uses SessionManager.forkFrom, not dir-copying
description: The legacy direct-session migration forks via pi's public `SessionManager.forkFrom` API rather than copying files into the unexported default-dir helper. Same r
tags: [migration, pi-sdk]
timestamp: "2026-12-10T12:48:54.410Z"
---

# Migration uses SessionManager.forkFrom, not dir-copying

The legacy direct-session migration forks via pi's public `SessionManager.forkFrom` API rather than copying files into the unexported default-dir helper. Same result; pi rewrites the session header itself. Deliberate spec deviation.
