---
type: Learning
title: Static build overwrites app/build used by local node server
description: Running the static build writes to `app/build/` — the same directory the local node server (`node.exe scripts/start.mjs`) serves from. Building static for deplo
tags: [build, devops]
timestamp: "2026-12-04T13:19:29.887Z"
---

# Static build overwrites app/build used by local node server

Running the static build writes to `app/build/` — the same directory the local node server (`node.exe scripts/start.mjs`) serves from. Building static for deployment silently breaks the local dev server's build.
