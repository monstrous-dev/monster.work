---
type: Learning
title: SSE stream tests need explicit lifecycle cleanup
description: Test helpers like `collect()` that read a live SSE generator must always `return()`/close, or a module-level `listeners` Set leaks across tests and detached tur
tags: [testing, sse]
resource: app/src/lib/server/home.test.ts
timestamp: "2026-12-03T18:49:00.772Z"
---

# SSE stream tests need explicit lifecycle cleanup

Test helpers like `collect()` that read a live SSE generator must always `return()`/close, or a module-level `listeners` Set leaks across tests and detached turns keep pushing events. For replay tests, read exactly N frames then close instead of reading a never-ending stream with a cap. When `stream.return()` races the pump loop, abort via the signal instead — it closes the queue first.
