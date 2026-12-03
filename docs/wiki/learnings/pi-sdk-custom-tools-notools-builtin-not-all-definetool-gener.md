---
type: Learning
title: "pi SDK custom tools: noTools 'builtin' not 'all', defineTool generics, tool events"
description: "Empirically confirmed on pi-coding-agent 1.8.0 while building the monster.work conductor (2026-12-03):"
tags: [pi, sdk, tools, testing, ego-browser]
timestamp: "2026-12-03T18:48:37.321Z"
---

# pi SDK custom tools: noTools 'builtin' not 'all', defineTool generics, tool events

Empirically confirmed on pi-coding-agent 1.8.0 while building the monster.work conductor (2026-12-03):

1. **`noTools: 'all'` suppresses custom tools too.** To have ONLY your custom tools, pass `noTools: 'builtin'` + `customTools: [...]` — the built-in set is exactly `read, bash, edit, write` (DEFAULT_TOOL_NAMES), and `grep/find/ls` are not in it, so they never activate by default.
2. **Typing `defineTool`:** the first generic is the **TypeBox schema type**, not the params. Use `const P = Type.Object({...})` then `defineTool<typeof P, MyDetails>({...})`; `params` is then inferred. The `execute` return must satisfy `AgentToolResult<TDetails>` — `structuredContent` and `details` default to `JsonValue`, so genericize `TDetails` or the object literal fails.
3. **`JsonValue` is not exported from `typebox`** (v1.3.27) — it lives in `@earendil-works/pi-ai`, a transitive dep. Avoid importing it; type through `AgentToolResult` (re-exported by pi-coding-agent) instead.
4. **Tool events reach `session.subscribe`:** `tool_execution_start { toolCallId, toolName, args }` and `tool_execution_end { toolCallId, toolName, result: { content: [{type:'text',text}] }, isError, durationMs }` — the bridge forwards them as chips without any extra plumbing.
5. **`vi.mock` of the SDK must include `defineTool`** if any module imported by the code under test calls it at module load (home-tools.ts does) — otherwise the test file fails to load, not just an assertion.
6. **A page with an SSE stream + polling never reaches `networkidle`** — in ego-browser use `waitForSelector` on a concrete element instead of `waitUntil: 'networkidle'`. Also, a screenshot mid-turn can catch the reply between the last delta and the `assistant`/`done` frames; re-read the DOM after it settles before calling it a truncation bug.
