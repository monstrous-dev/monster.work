---
type: Learning
title: "E2E seams for the work-type graph chat: MONSTER_FAKE_CHAT + fresh temp home"
description: "Two seams made the chief-stack port testable end to end without a model or the user's real data:"
tags: [testing, e2e, fake-chat, pi-sdk, ego-browser]
timestamp: "2026-12-06T10:52:40.319Z"
---

# E2E seams for the work-type graph chat: MONSTER_FAKE_CHAT + fresh temp home

Two seams made the chief-stack port testable end to end without a model or the user's real data:

1. **MONSTER_FAKE_CHAT=<add-reviewer|invalid|plain>** (env.ts, like chief's CHIEF_FAKE_CHAT): `getWorkTypeChat()` swaps the in-process pi session for `createFakeChatStarter` + `fakeChatReply`, which reads the current spec out of the prompt's "Current spec: " line and answers with a real `monster-edit` fence. The canned add-reviewer reply inserts a `security-review` node — so it DUPLICATES once that node is already in the graph, and the validator honestly refuses it (observed live in e2e). Restart from a fresh home to replay the full draft flow.

2. **Fresh temp home e2e**: `MONSTER_WORK_HOME=/tmp/monster-e2e MONSTER_NO_PROCESSOR=1 PORT=5193 node build` (from app/) boots the built server isolated from ~/.monster.work; migration v7 + graph seeding run automatically; `curl` walks the whole API. Git Bash mangles `taskkill /PID` — use `MSYS_NO_PATHREF=1 taskkill //PID <pid> //T //F` (house rule: exact PID only).

Also worth remembering:
- `SessionManager.create(cwd, dir, { id })` accepts a FIXED session id; `SessionManager.findById(cwd, id, dir)` re-opens that conversation later — this is how the per-work-type resumable chat works in-process (file: `<timestamp>_<id>.jsonl` under pi-sessions/work-type-chat/).
- pele SVGs theme through CSS vars (`--pele-bg/fg/muted/line/surface/surface-alt/border/accent/radius/font*`) set on the `.diagram` wrapper — restyling to Midday zinc needed no library change.
- The GUI e2e ran through ego-browser (`ego-browser nodejs < round-N.mjs`): text waits must be unique ("Pending draft" matches both the panel and the dock banner) and form selectors need aria-labels once two textareas share a page.
