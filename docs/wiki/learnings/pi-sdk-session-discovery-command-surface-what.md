---
type: Learning
title: pi SDK session discovery + command surface (what /resume reads, SDK equivalents of TUI commands)
description: Researched in pi 1.8.0 (`dist/core/session-manager.{js,d.ts}`, `dist/modes/interactive/interactive-mode.js`) while speccing the shared session store (docs/specs
tags: [pi, sessions, sdk, gotchas]
timestamp: "2026-12-10T11:52:49.809Z"
---

# pi SDK session discovery + command surface (what /resume reads, SDK equivalents of TUI commands)

Researched in pi 1.8.0 (`dist/core/session-manager.{js,d.ts}`, `dist/modes/interactive/interactive-mode.js`) while speccing the shared session store (docs/specs/2026-12-10-shared-pi-session-store.md):

- **Discovery**: the `/resume` picker's "Current Folder" tab = `SessionManager.list(cwd)` over `~/.pi/agent/sessions/--<encoded-cwd>--/` (leading slash stripped, `/:\\` → `-`, wrapped in `--...--`). With a custom sessionDir it filters by header-cwd match instead. "All" tab = `listAll()` over the whole sessions root.
- **TUI-only commands**: `/new`, `/resume`, `/fork`, `/rename` etc. are interactive-mode code — the SDK has no prompt-level equivalent. SDK mappings: `/new` → `SessionManager.create(cwd)` (omit sessionDir), `/resume` → `SessionManager.list(cwd)` + `open(file)`, `/fork` → `SessionManager.forkFrom(src, targetCwd)`, `/rename` → `SessionManager.appendSessionInfo(name)` (getter: `getSessionName()`), `/compact` → `session.compact()` ("the manual entry point used by /compact"), `/model` → `runtime.getAvailableSnapshot()` + `session.setModel(model)`.
- **`expandPromptTemplates: true`** on `prompt()` is what dispatches extension commands and expands project prompt templates; the SDK default is **false** (1.8.0 d.ts line ~673). monster.work passes false in chat.ts:187 for all chat; direct mode needs true to get native templates.
- **Env/flags**: `PI_CODING_AGENT_DIR` (config dir) and `PI_CODING_AGENT_SESSION_DIR` / `--session-dir` (storage) exist, but the SDK path needs none of them — explicit SessionManager args cover it.
- Session files are append-only JSONL; first line is a header with `id`/`cwd`/`timestamp`. One-writer-at-a-time: concurrent appends from two processes branch the tree; reopen (`SessionManager.open`) re-reads the file and picks up the other client's turns.
