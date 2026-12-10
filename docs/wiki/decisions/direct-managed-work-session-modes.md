---
type: Decision
title: Direct | managed work-session modes with managed as default
description: The main project chat becomes the workbench with a mode switch. **Managed** (default) is the existing conductor plus the workbench tools (run observation, steering, preview chips — 14 custom tools total); mid-run user messages land as steering notes applied at the next run. **Direct** is a real pi coding agent in the project folder, armed explicitly per project.
tags: [ux, sessions]
resource: app/src/lib/server/direct.ts
timestamp: "2026-12-10T11:12:41.705Z"
---

# Direct | managed work-session modes with managed as default

The main project chat becomes the workbench with a mode switch. **Managed** (default) is the existing conductor plus the workbench tools — `resume_run`, `stop_run`, `run_status`, `run_logs`, `add_steering` (steering notes applied at the next run), later also `serve_project`, `stop_project_server` and `list_projects`; 14 custom tools in all (refreshed 2026-12-10; the spec-time "five steering tools" was the design count). **Direct** swaps to a real pi coding agent in the project folder (`buildSession` with project cwd + builtins enabled), armed explicitly once per project since it edits/runs with no gates. Design doc: `docs/design/2026-12-08-direct-managed-work-session-ux.md`.
