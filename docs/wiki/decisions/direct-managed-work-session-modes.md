---
type: Decision
title: Direct | managed work-session modes with managed as default
description: The main project chat becomes the workbench with a mode switch. **Managed** (default) is the existing conductor plus five steering tools (`resume_run`, `stop_ru
tags: [ux, sessions]
resource: app/src/lib/server/direct.ts
timestamp: "2026-12-08T12:01:05.823Z"
---

# Direct | managed work-session modes with managed as default

The main project chat becomes the workbench with a mode switch. **Managed** (default) is the existing conductor plus five steering tools (`resume_run`, `stop_run`, `run_status/logs`, `add_steering`); mid-run user messages land as steering notes applied at next run. **Direct** swaps to a real pi coding agent in the project folder (`buildSession` with project cwd + builtins enabled), armed explicitly once per project since it edits/runs with no gates. Design doc: `docs/design/2026-12-08-direct-managed-work-session-ux.md`.
