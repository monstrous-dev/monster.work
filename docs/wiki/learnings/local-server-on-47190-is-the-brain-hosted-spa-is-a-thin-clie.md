---
type: Learning
title: Local server on 47190 is the brain; hosted SPA is a thin client
description: The hosted SPA only renders; all command execution (`/new`, etc.) happens on the local server on port 47190. After building/deploying a new version, that server
tags: [architecture, testing]
timestamp: "2026-12-10T14:05:19.583Z"
---

# Local server on 47190 is the brain; hosted SPA is a thin client

The hosted SPA only renders; all command execution (`/new`, etc.) happens on the local server on port 47190. After building/deploying a new version, that server must be manually restarted or live browser tests will silently exercise stale code (it was still on 0.6.2 while 0.6.3/0.6.4 shipped).
