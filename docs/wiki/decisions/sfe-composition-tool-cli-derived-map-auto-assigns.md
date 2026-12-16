---
type: Decision
title: "SFE composition tool: CLI-derived map, auto-assigns when switched on"
description: **Decision (accepted, 2026-12-15).** Project composition (Surfaces · Core Features · Entities) is mapped by a real CLI, the **SFE composition CLI**, controlled 
tags: [sfe, tools, composition, intake, grilling]
status: accepted
resource: app/scripts/sfe.mjs
timestamp: "2026-12-15T15:46:42.463Z"
---

# SFE composition tool: CLI-derived map, auto-assigns when switched on

**Decision (accepted, 2026-12-15).** Project composition (Surfaces · Core Features · Entities) is mapped by a real CLI, the **SFE composition CLI**, controlled from the new `/tools` tab. This deliberately revises ADR-0002's "auto-derived from code rejected": the derivation is no longer an invisible background rewrite but an explicit, switchable tool the person owns.

- **The map**: `npm run sfe -- <project>` / `node scripts/sfe.mjs <project>` scans a project on demand in a few seconds (deterministic static scan, no LLM) and writes `<project>/.monster/sfe.json`. Every project's map stays on disk in its own folder, so it is project context for the Chief (`list_projects` reports it), grilling, classification, item chats, direct sessions and run specs. The server shares the same engine (`src/lib/sfe/scan.mjs`) and exposes `GET/POST /api/projects/:id/sfe` for on-demand scans.
- **Tool on** (`settings.tool.sfe.enabled = '1'`): every work item gets a Surface · Core Feature · Entity assignment from the project map — on intake (`acceptIntake` → `assignSfeForProject`), and again when the classifier settles a target project. The New form previews the same deterministic assignment (`POST /api/sfe/assign`). Registration, intake and completed runs refresh the map.
- **Tool off** (default): nothing is auto-assigned. `POST /api/grill` tells grilling to ask which Surface, Core Feature and Entity the work touches; the New form has manual SFE fields (datalist suggestions read from the map if one exists).
- **Storage**: schema v12 adds `work_items.sfe` (JSON SfeAssignment: refs + source `tool|grill|manual` + reason + timestamp).

Alternatives rejected: LLM-based assignment (not deterministic, can fail to assign) and parsing routes/types for the graph without a user switch (ADR-0002's concern). The switch keeps both worlds: automatic when trusted, conversational when not.
