---
type: Learning
title: Boot-time schema migrations move direct sessions into pi's native store
description: "Two boot mechanisms, not one: schema migrations (SCHEMA_VERSION, pure DDL — v10 added work_items.handoffSessionFile) and a one-time session migration gated by the direct_session_migration settings key, which fork-copies legacy direct-sessions files into pi's native per-cwd store (copy, never move)."
tags: [migrations, sessions]
resource: app/src/lib/server/direct.ts
timestamp: "2026-12-14T13:21:45.078Z"
---

# Boot-time schema migrations move direct sessions into pi's native store

On server start, pending migrations fire automatically — two distinct mechanisms, don't conflate
them (corrected 2026-12-14):

- **Schema migrations** (`MIGRATIONS` in db.ts, gated by `SCHEMA_VERSION`) are pure DDL — v10
  added `work_items.handoffSessionFile` (the run→terminal hand-off marker). No data movement.
- **The one-time session migration** is NOT a schema migration: `migrateDirectSessionFiles`
  (direct.ts) runs on boot and is gated by a `direct_session_migration` settings key, not the
  schema version. It copies every legacy `~/.monster.work/direct-sessions` file into pi's native
  per-cwd store via `SessionManager.forkFrom`, renames the fork `monster.work — <title>`, and
  re-points the row — **copy, never move** (the legacy dir stays for cheap rollback); a project
  that no longer resolves is skipped and its file stays put.

First boot ran it for 2 session files, after which `/resume` in pi shows them.
