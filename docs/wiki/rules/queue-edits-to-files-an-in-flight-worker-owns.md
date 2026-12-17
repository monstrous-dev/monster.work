---
type: Rule
title: Queue edits to files an in-flight worker owns
description: When a request touches files currently being edited by an active worker (here graph-interpreter worker on `work-types.ts`, `types.ts`, work-type detail page), s
tags: [concurrency, workflow]
timestamp: "2026-12-17T10:12:19.341Z"
---

# Queue edits to files an in-flight worker owns

When a request touches files currently being edited by an active worker (here graph-interpreter worker on `work-types.ts`, `types.ts`, work-type detail page), scope it as a tracked TODO queued immediately after that work ships instead of editing in parallel.
