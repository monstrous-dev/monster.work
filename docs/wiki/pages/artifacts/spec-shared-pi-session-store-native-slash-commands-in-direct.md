---
type: Artifact
title: "Spec: shared pi session store + native slash commands in direct mode"
description: "`docs/specs/2026-12-10-shared-pi-session-store.md` covers two parts. **Part 1:** `createDirectSession` stops passing a custom dir so sessions land in pi's nativ"
tags: [spec, sessions, pi-sdk, monster.work]
timestamp: "2026-12-10T11:53:08.034Z"
---

# Spec: shared pi session store + native slash commands in direct mode

`docs/specs/2026-12-10-shared-pi-session-store.md` covers two parts. **Part 1:** `createDirectSession` stops passing a custom dir so sessions land in pi's native `~/.pi/agent/sessions/--<encoded project>--/`; one-time migration renames legacy files `monster.work — <title>` (via `appendSessionInfo`), updates DB paths, keeps the old dir for rollback; new `session-store.ts` reads sessions back with a `source` label (app/terminal/handoff); fork-on-done writes read-only hand-offs (schema v10); one-writer rule — app detects terminal writes by mtime and reopens instead of branching. **Part 2:** `direct-commands.ts` maps `/new /resume /fork /rename /model /compact /thinking /help` to SDK equivalents (pi's interactive commands are TUI-only); unknown `/x` falls through to the model; `expandPromptTemplates: true` for direct sessions only. Review §6 behaviors and §9 acceptance criteria before implementing.
