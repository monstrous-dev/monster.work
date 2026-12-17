---
type: Entity
title: pi in-process runtime (src/lib/server/pi.ts)
description: "Jantje pattern: createAgentSession, app-owned agentDir at ~/.monster.work/pi-agent, ModelRuntime via files not env vars, sessions per work item with idle disposal, subscribe-before-prompt bridged to SSE. Also builds the workbench's direct sessions (native per-cwd store, tools allowlist, project cwd, prompt templates) and the done-gate hand-off fork."
tags: [pi, runtime, sse, direct-sessions]
resource: app/src/lib/server/pi.ts
timestamp: "2026-12-11T10:53:25.252Z"
---

# pi in-process runtime (src/lib/server/pi.ts)

Follows the Jantje pattern doc: `createAgentSession`, app-owned `agentDir` at `~/.monster.work/pi-agent` (auth/models/settings copied from `~/.pi/agent`), `ModelRuntime` via files not env vars, sessions per work item with idle disposal, and subscribe-before-prompt bridged to SSE. Session continuity survives server restarts.

## The workbench additions (2026-12-08)

- **`tools` allowlist** — `buildSession` takes an explicit `tools: string[]` that wins over
  `noTools` (the SDK applies it directly); [[sdk-tools-allowlist-controls-file-access]].
- **Direct sessions** — `createDirectSession(projectPath, sessionFile, access)`: a coding agent
  IN the project folder (cwd = the project), builtins named by `DIRECT_TOOLS` (`full` = read/edit/
  write/bash, `files` = bash stripped) per the direct-mode access knob in `access.ts`, persona from `directPrompt(projectPath)` — "not the manager: never file work items or start runs". Since the
  2026-12-10 shared-store decision ([[share-pi-native-session-store]]) it passes **no custom
  session dir** — sessions land in pi's native per-cwd store, deliberately shared with terminal
  clients (this narrows ADR-0020's isolation; auth/models stay app-owned under `pi-agent/`) —
  and builds with `promptTemplates: true`, so the project's own `.pi` prompt templates answer to
  `/name` in direct mode (every other session type keeps `noPromptTemplates`).
- **The manager's prompt** — `homePrompt()` names the tool set; since 0.14.0 it is **ten** tools
  (`ledger_summary`, `list_items`, `list_projects`, `get_item`, `file_work`, `set_delivery`,
  `run_item`, `add_steering`, `serve_project`, `stop_project_server`). The workbench round (2026-12-10)
  had grown it to fourteen with the zeroshot-conductor run tools (`resume_run`, `stop_run`,
  `run_status`, `run_logs`) — those four died with the engine ([[zeroshot-engine-removal-in-0-14-0]],
  [[chat-first-homepage-pi-conductor-action-chips]]) — see [[direct-managed-work-session-modes]].
- **The done-gate hand-off** (2026-12-10, schema v10) — `itemSessionFile(publicId)` finds the
  newest `.jsonl` under `pi-sessions/<publicId>/` (null when the item was never chatted with) and
  `forkItemSessionToProject(publicId, title, projectPath)` forks that conversation into the
  project's native store via `SessionManager.forkFrom`, named for the terminal picker. A fork,
  not a move: the item's own file stays the app's source of truth. Used by
  [[handoff-fork-on-done]].

## The shared-store additions (2026-12-10)

- **Native per-cwd session store** — `createDirectSession` no longer passes a custom
  `sessionDir`: `SessionManager.create(projectPath)` / `open(sessionFile)` write and read
  pi's own store (`~/.pi/agent/sessions/--<encoded project>--`), deliberately shared with
  terminal clients ([[share-pi-s-native-session-store-between-monster]]).
  `session-store.ts` is the app's read side (list + source labels); writing stays here.
- **Prompt templates on in direct mode** — `buildSession` takes `promptTemplates?: boolean`;
  direct sessions pass `true` so the project's own `.pi` templates answer unknown `/word`s.
- **Hand-off fork** — `itemSessionFile(publicId)` finds the item chat's newest session file;
  `forkItemSessionToProject(...)` forks it into the project's store, named
  `monster.work — <title>`, never throwing (an approval must not fail on a gift). Wired via
  `setSessionHandoffWriter` in hooks.server.ts — workitems.ts never imports the pi runtime.
