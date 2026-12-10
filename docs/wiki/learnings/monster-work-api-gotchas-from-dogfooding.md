---
type: Learning
title: monster.work API gotchas from dogfooding
description: "Two dogfood API gotchas (targetProject needed the path; resume_run split multi-word prompts) are FIXED 2026-12-10; the Chief's run_logs tool remains a live SSE stream with no history endpoint — read it with an SSE client."
tags: [monster.work, api]
timestamp: "2026-12-10T07:27:26.134Z"
---

# monster.work API gotchas from dogfooding

Intake's `targetProject` expects the project path, not the name. `resume_run` splits multi-word prompts on spaces, so callers must send single-token prompts. The Chief's `run_logs` tool is a live SSE stream on GET — it holds the connection open and has no history endpoint; read it with an SSE client.

## Status (2026-12-10)

- **targetProject — FIXED.** `findRegisteredProject` now accepts the registered name or a path
  ([[intake-resolves-target-by-name-or-path]]) and stores the registry's path either way.
- **resume_run prompt splitting — FIXED.** All zeroshot spawns run `node <entry> ...args` with
  `shell:false` ([[spawn-node-shell-false-never-cmd-exe]]); a multi-word prompt is one argv
  element and reaches the run verbatim.
- **run_logs SSE — still true** for the Chief's live stream; the app's new history tail
  (`GET /api/runs/[id]/logs?tail=N`) covers post-hoc reads of engine runs.
