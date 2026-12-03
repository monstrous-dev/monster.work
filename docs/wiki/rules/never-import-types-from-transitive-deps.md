---
type: Rule
title: Never import types from transitive deps; use SDK re-exports
description: `@earendil-works/pi-ai` is only hoisted transitively, so importing `JsonValue` from it is fragile. Prefer types re-exported by the direct dependency (`pi-coding
tags: [typescript, pi-sdk]
timestamp: "2026-12-03T18:49:00.758Z"
---

# Never import types from transitive deps; use SDK re-exports

`@earendil-works/pi-ai` is only hoisted transitively, so importing `JsonValue` from it is fragile. Prefer types re-exported by the direct dependency (`pi-coding-agent` re-exports `AgentToolResult`, which already carries `structuredContent?: JsonValue`) or let `defineTool`'s generics infer — no explicit import needed.

Also: `defineTool`'s first generic is the **TypeBox schema type**, not the static params — declare the schema in a `const` and use `Static<typeof X>`.
