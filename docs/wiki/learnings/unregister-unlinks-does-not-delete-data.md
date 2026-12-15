---
type: Learning
title: Unregister flags the row — nothing is ever deleted
description: "Unregistering sets projects.unregisteredAt (schema v11) instead of deleting the row: v8 foreign keys made hard DELETE throw for any project with sessions/events, and re-registering re-arms the SAME row so children keep their parent and every view restores."
tags: [projects, unregister, schema, gotcha]
resource: app/src/lib/server/projects.ts
resource: app/src/lib/server/projects.ts
timestamp: "2026-12-14T13:22:11.502Z"
---

# Unregister flags the row — nothing is ever deleted

Unregistering a project **flags the registry row, it never deletes anything** (schema v11,
2026-12-14): `deleteProject` sets `projects.unregisteredAt`, and the row stays put with a stable
id — so `direct_sessions`, `project_events` and `dev_servers` (v8, foreign keys ON) keep their
parent. Re-registering the folder **re-arms the same row** (`registerProject` does a full-table
path match with `includeUnregistered`; dormant = unregistered or hidden demo → UPDATE
name/unregisteredAt/hidden), so work items, runs, chats, recaps and receipts reappear in every
view — the confirm dialog's "re-registering brings them all back" is literally true.

Why not DELETE: a hard DELETE threw `FOREIGN KEY constraint failed` for any project with a
workbench session or event history (the 0.6.6 bug), and even without the constraint, a fresh row
on re-register would orphan the children under a new id.

Guards/nuances: a 409 is returned only while a **run is live** on the folder (stop it first);
captured/queued work is fine — it just hides until the project is back. A dev server started from
the preview chip is NOT stopped by unregistering. Nothing on disk is touched
(`~/.monster.work/items/`, `~/.zeroshot/<runId>.db`). Unregistered rows drop out of every read
surface at once: `registeredScopeSQL`, `listProjects`, the inbox project list, work-type item
counts and direct-session lists — see [[registry-read-scope-hides-never-deletes]].
