---
type: Decision
title: Direct/managed work sessions spec locked in
description: Spec at `docs/specs/2026-12-08-direct-managed-work-sessions.md` defines direct work sessions with full project folder access (read/edit/bash from message one, a
tags: [spec, direct-mode, sessions]
resource: docs/specs/2026-12-08-direct-managed-work-sessions.md
timestamp: "2026-12-10T11:17:53.415Z"
---

# Direct/managed work sessions spec locked in

Spec at `docs/specs/2026-12-08-direct-managed-work-sessions.md` defines direct work sessions with full project folder access (read/edit/bash from message one, armed once per project), controlled by Settings → Runtime → Direct mode access (`Full / Files-only / Off`), named per-scope sessions, and ledger recording of every direct turn/tool call into `project_events`.

Includes schema v8 (`direct_sessions`, `project_events`, `dev_servers`, steering notes, per-project dev command), seven new conductor tools (`resume_run`, `stop_run`, `run_status`, `run_logs`, `add_steering`, `serve_project`, `stop_project_server`), and outcome cards with Adjust & rerun / Resume with note / Approve / File follow-up.

The chain grew schema v9 afterwards (filing-form rework + the hidden demo project, commit c5befc2) — the demo project hides its direct sessions from every surface; see [[demo-project-self-seeding-sample-data]].
