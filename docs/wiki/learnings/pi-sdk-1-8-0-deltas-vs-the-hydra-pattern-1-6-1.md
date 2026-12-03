---
type: Learning
title: pi SDK 1.8.0 deltas vs the Hydra pattern (1.6.1) that shaped monster.work's bridge
description: Pinned `@earendil-works/pi-coding-agent` 1.8.0 for monster.work (`app/src/lib/server/pi.ts` + `chat.ts`). What differs from the 1.6.1 pattern and what it forced
tags: [pi, monster-work, gotchas]
timestamp: "2026-12-03T15:01:56.617Z"
---

# pi SDK 1.8.0 deltas vs the Hydra pattern (1.6.1) that shaped monster.work's bridge

Pinned `@earendil-works/pi-coding-agent` 1.8.0 for monster.work (`app/src/lib/server/pi.ts` + `chat.ts`). What differs from the 1.6.1 pattern and what it forced:

- `getLastAssistantText()` skips a failed/aborted reply and returns the PREVIOUS good one (pi #12119). Reading it after a failed turn duplicated the old reply into the failed turn's record — found live. The bridge reads THIS turn's own assistant message (`session.messages.slice(assistantBefore)`, text blocks) instead.
- `prompt()` on a busy session REJECTS (needs steer/followUp): one turn per session, a second POST is a 409.
- `prompt()` expands slash commands / prompt templates by default: pass `expandPromptTemplates: false` for user-authored chat text.
- `createAgentSession` with boundaries omitted defaults its SessionManager to `~/.pi/agent/sessions` and its runtime to `~/.pi/agent/auth.json` — always pass `sessionManager`, `settingsManager`, `resourceLoader`, `modelRuntime`.
- `SessionManager.continueRecent(cwd, sessionDir)` opens the newest session in a custom dir or starts one: per-item continuity with NO database column. `SessionManager.open(path, sessionDir?)` gained `sessionDir`.
- `ModelRuntime.create` does no network unless `allowModelNetwork: true`; it writes `models-store.json` next to `models.json`.
- A mock of the SDK (`vi.mock`) is enough to unit-test the factory/cache glue; the real SDK was verified with a local OpenAI-compatible stub provider (no tokens, no network).
