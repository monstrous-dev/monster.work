---
type: Entity
title: pi in-process runtime (src/lib/server/pi.ts)
description: "Follows the Jantje pattern doc: `createAgentSession`, app-owned `agentDir` at `~/.monster.work/pi-agent` (auth/models/settings copied from `~/.pi/agent`), `Mode"
tags: [pi, runtime, sse]
timestamp: "2026-12-03T15:05:32.963Z"
---

# pi in-process runtime (src/lib/server/pi.ts)

Follows the Jantje pattern doc: `createAgentSession`, app-owned `agentDir` at `~/.monster.work/pi-agent` (auth/models/settings copied from `~/.pi/agent`), `ModelRuntime` via files not env vars, sessions per work item with idle disposal, and subscribe-before-prompt bridged to SSE. Session continuity survives server restarts.
