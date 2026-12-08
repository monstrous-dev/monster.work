---
type: Entity
title: Direct | managed workbench — server modules
description: The four modules behind the workbench (spec docs/specs/2026-12-08-direct-managed-work-sessions.md) — direct.ts (named pi sessions per project + project_events ledger), steering.ts (notes applied at the next run), devserver.ts (one dev server per project, pid in DB), access.ts (the direct-mode knob).
tags: [workbench, direct-sessions, steering, devserver, access]
timestamp: "2026-12-08T12:44:14.392Z"
---

# Direct | managed workbench — server modules

The direct | managed workbench (decisions: [[direct-managed-work-session-modes]],
[[dev-servers-run-until-explicitly-stopped]]) added four server modules, spec
`docs/specs/2026-12-08-direct-managed-work-sessions.md`:

- **`app/src/lib/server/direct.ts`** — named pi coding-agent sessions per project
  (`direct_sessions` table, session key, armedAt). Same three-part split as home.ts with three
  differences: fan-out is per session key; **every turn and tool call lands in `project_events`**
  (kinds: turn | tool | server | session, the person's answer to "should direct activity be in
  the ledger" was yes); a LIVE session's transcript comes from pi itself, a cold one replays
  recorded turn rows (marked partial). Arm is explicit (create = armed); sessions dispose on
  server shutdown (`disposeDirectSessions`, hooks).
- **`app/src/lib/server/steering.ts`** — a note captured while a run is live (or after a
  failure) that the NEXT run's input carries under `STEERING_SECTION_TITLE`
  ("## Steering notes (from the person…)"). The honesty rule: a message NEVER reaches a running
  cluster — zeroshot takes no stdin ([[zeroshot-no-stdin-no-steering]]) — so steering is always
  "applies at the next run", and the note is cleared only once the run actually spawned
  (zeroshot.ts clears in its `onSpawn`). `addSteering` replaces any pending note; capped at
  2000 chars.
- **`app/src/lib/server/devserver.ts`** — one previewable dev server per project: runs the
  project's configured `devCommand` (optional `{{port}}` placeholder) detached, records its pid
  (the ONLY thing that may stop it), parses the URL from its output, waits for an answer, keeps
  a 20-line log tail for the chip's popover. Lifetime: **runs until explicitly stopped** —
  survives tab closes, mode switches and app restarts (row persists; port range 47000–47099,
  60 s start timeout).
- **`app/src/lib/server/access.ts`** — the direct-mode access knob (Settings → Runtime):
  `full` (read/edit/write/bash), `files` (bash stripped), `off` (no direct sessions). Stored in
  `settings`, defaults to `full`; managed mode is never touched.

## Relationships

- [[pi-in-process-runtime-src-lib-server-pi-ts]] — `createDirectSession`, `DIRECT_TOOLS`,
  `directPrompt` live in pi.ts
- [[zeroshot-run-launcher-src-lib-server-zeroshot-ts]] — the run side the steering notes ride
  into, and whose `runZeroshot` backs the conductor's `resume_run`/`stop_run`/`run_status`/
  `run_logs` tools
- [[runs-ledger]] — `/api/runs/[id]/resume` (resume with a note) extends the run ledger's API
