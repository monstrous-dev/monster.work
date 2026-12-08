---
type: Entity
title: pi in-process runtime (src/lib/server/pi.ts)
description: "Jantje pattern: createAgentSession, app-owned agentDir at ~/.monster.work/pi-agent, ModelRuntime via files not env vars, sessions per work item with idle disposal, subscribe-before-prompt bridged to SSE. Also builds the workbench's direct sessions (tools allowlist, project cwd)."
tags: [pi, runtime, sse, direct-sessions]
resource: app/src/lib/server/pi.ts
timestamp: "2026-12-08T12:44:14.392Z"
---

# pi in-process runtime (src/lib/server/pi.ts)

Follows the Jantje pattern doc: `createAgentSession`, app-owned `agentDir` at `~/.monster.work/pi-agent` (auth/models/settings copied from `~/.pi/agent`), `ModelRuntime` via files not env vars, sessions per work item with idle disposal, and subscribe-before-prompt bridged to SSE. Session continuity survives server restarts.

## The workbench additions (2026-12-08)

- **`tools` allowlist** — `buildSession` takes an explicit `tools: string[]` that wins over
  `noTools` (the SDK applies it directly); [[sdk-tools-allowlist-controls-file-access]].
- **Direct sessions** — `createDirectSession(projectPath, access)`: a coding agent IN the
  project folder (cwd = the project), builtins named by `DIRECT_TOOLS` (`full` = read/edit/
  write/bash, `files` = bash stripped) per the direct-mode access knob in `access.ts`, persona from `directPrompt(projectPath)` — "not the manager: never file work items or start runs".
- **The manager's prompt** — `homePrompt()` now names **fourteen** tools: the original seven
  (`ledger_summary`, `list_items`, `list_projects`, `get_item`, `file_work`, `set_delivery`,
  `run_item`) plus the workbench steering/serving set (`resume_run`, `stop_run`, `run_status`,
  `run_logs`, `add_steering`, `serve_project`, `stop_project_server`) — see
  [[direct-managed-work-session-modes]].
