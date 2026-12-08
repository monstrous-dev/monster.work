---
type: Decision
title: "Direct | managed work sessions: the main chat becomes a two-brain workbench"
description: "**Decision (accepted, 2026-12-08).** One canvas, two brains, a switch — managed boots every time; direct is armed per project and restricted by one global setting. Direct sessions are named, per project, full read/edit/bash in the project folder, recorded into the ledger."
tags: [workbench, direct-mode, managed, steering, preview, adr]
status: accepted
resource: app/src/lib/server/direct.ts
timestamp: "2026-12-08T14:30:00.000Z"
---

# Direct | managed work sessions: the main chat becomes a two-brain workbench

**Decision (accepted, 2026-12-08).** The main chat gets a mode switch — **managed** (the
conductor: file → classify → zeroshot → gates) and **direct** (a full pi coding agent sitting in
the project folder). Managed is the default on every visit. Switching to direct is a deliberate
act: a project must be chosen, and the first entry per project shows the arm card ("read, edit
and run code in <path> … without approval gates. Enable?"). One global setting,
Settings → Runtime → direct-mode access (`full | files | off`), restricts every project.

This is the deliberate reversal of "work runs through zeroshot, never through this session":
direct sessions get the builtins (read/edit/write, bash — `buildSession`'s first caller with a
non-app cwd; the factory passes an explicit `tools` allowlist, so `files` simply omits bash).
They are **named and multiple per project** (the person starts a session per scope/task), each
with its own pi session file, and **every turn and tool call lands in `project_events`** — the
ledger records direct work (the person's answer was yes).

**Honesty rules that shaped the UX:** a zeroshot cluster takes no stdin, so a message during a
live managed run is a **steering note** ("applies at the next run", compiled into the next run's
input as `## Steering notes`, cleared once the run actually spawns) — never "sent to the running
agents"; `zeroshot resume <id> [prompt]` is the one way a message reaches a settled run. Runs
settle as **outcome cards in the conversation** (a `run` SSE frame on both item and home hubs)
with adjust/rerun, resume-with-note, approve/reject, follow-up affordances; the runner's unused
`onStdout` hook now streams a rate-limited `run-log` tail. The **preview strip** shows the
session's results: document tabs render in-app (auto-pinned `latest` + files the session touched)
and the project's dev server runs **until stopped** (recorded pid, URL parsed from stdout, opened
in a real new browser tab — an https page cannot iframe loopback http).

Spec: `docs/specs/2026-12-08-direct-managed-work-sessions.md` · design:
`docs/design/2026-12-08-direct-managed-work-session-ux.md`.
