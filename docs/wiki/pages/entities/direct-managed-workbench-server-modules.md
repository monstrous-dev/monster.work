---
type: Entity
title: Direct | managed workbench — server modules
description: The six modules behind the workbench — direct.ts (named pi sessions per project + project_events ledger), direct-commands.ts (pi's /command table), session-store.ts (read side of the shared pi store), steering.ts (notes applied at the next run), devserver.ts (one dev server per project, pid in DB), access.ts (the direct-mode knob).
tags: [workbench, direct-sessions, steering, devserver, access]
timestamp: "2026-12-10T14:40:00.000Z"
---

# Direct | managed workbench — server modules

The direct | managed workbench (decisions: [[direct-managed-work-session-modes]],
[[dev-servers-run-until-explicitly-stopped]]) grew to **six** server modules (originally four,
spec `docs/specs/2026-12-08-direct-managed-work-sessions.md`; the shared-store spec
`docs/specs/2026-12-10-shared-pi-session-store.md` added the last two):

- **`app/src/lib/server/direct.ts`** — named pi coding-agent sessions per project
  (`direct_sessions` table, session key, armedAt). Same three-part split as home.ts with three
  differences: fan-out is per session key; **every turn, tool call and command lands in
  `project_events`** (kinds: turn | tool | server | session | command, the person's answer to
  "should direct activity be in the ledger" was yes); a LIVE session's transcript comes from pi
  itself, and a COLD one replays the session FILE via `readSessionTranscript` (full fidelity —
  the same turns `/resume` shows); a row without a session file (brand-new or `/new`'ed) replays
  ledger turns **cut at the last `session`-kind boundary marker** so a fresh conversation starts
  instantly empty. Arm is explicit (create = armed); sessions dispose on server shutdown
  (`disposeDirectSessions`, hooks). Extra duties since the shared-store decision:
  `migrateDirectSessionFiles` (one-time boot migration, copy-not-move via `forkFrom`), the
  **one-writer heartbeat** (`lastKnownWrite` mtimes — an external write from a pi terminal inside
  the recent window publishes "reopened — the session file changed on disk" instead of silently
  branching), `deleteDirectSessionRow` removes the transcript file with the row, and the `/`
  dispatch: a leading slash is routed to the command table BEFORE the auth gate (control ops work
  even when pi has no credentials); an unknown `/word` falls through to a normal turn with
  prompt-template expansion on.
- **`app/src/lib/server/direct-commands.ts`** — pi's native slash commands, mapped onto the SDK
  (`/new /resume /fork /rename /model /compact /thinking /help`); each entry calls the SDK call
  pi's TUI would. pi has first claim on a `/name` only when this table knows it.
  [[direct-command-defs-command-registry]] holds the client-safe defs in `types.ts`.
- **`app/src/lib/server/session-store.ts`** — the READ side of pi's native per-cwd store:
  `readSessionTranscript` (the file IS the transcript), `listProjectSessions` (the exact listing
  a terminal `/resume` shows) and `listForApp` (sessions labeled app / handoff / terminal, joined
  with `direct_sessions` + `work_items.handoffSessionFile`). Read-only by design — the store can
  never be corrupted from here; writing stays in pi.ts/direct.ts.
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
- **`app/src/lib/server/access.ts`** — the direct-mode access knob (Settings → Agent, the renamed Runtime tab):
  `full` (read/edit/write/bash), `files` (bash stripped), `off` (no direct sessions). Stored in
  `settings`, defaults to `full`; managed mode is never touched.

## Relationships

- [[pi-in-process-runtime-src-lib-server-pi-ts]] — `createDirectSession`, `DIRECT_TOOLS`,
  `directPrompt` live in pi.ts
- [[zeroshot-run-launcher-src-lib-server-zeroshot-ts]] — the run side the steering notes ride
  into, and whose `runZeroshot` backs the conductor's `resume_run`/`stop_run`/`run_status`/
  `run_logs` tools
- [[runs-ledger]] — `/api/runs/[id]/resume` (resume with a note) extends the run ledger's API
