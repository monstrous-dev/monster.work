---
type: Learning
title: SSE stream tests need explicit lifecycle cleanup
description: Test helpers like `collect()` that read a live SSE generator must always `return()`/close, or a module-level `listeners` Set leaks across tests and detached tur
tags: [testing, sse]
resource: app/src/lib/server/home.test.ts
timestamp: "2026-12-04T10:45:00.000Z"
---

# SSE stream tests need explicit lifecycle cleanup

A live SSE generator never ends on its own, so every reader must close it explicitly. The current `home.test.ts` pattern (2026-12-04): read exactly the frames you need with `stream.next()`, then `stream.return(undefined)` — never read a never-ending stream with a cap. When `stream.return()` would race the pump loop (`for await` over the stream), abort via the `AbortSignal` instead — `abort.abort()` closes the queue first, so the parked `next()` lets go at once. (The earlier `collect()` helper is gone; the lesson survives in the inline pattern.)
