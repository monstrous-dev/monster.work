---
type: Decision
title: SFE scans run in the background; sidebar notifications + Projects SFE controls
description: **Decision (accepted, 2026-12-15).** SFE maps are kept fresh by a background job system instead of blocking requests or requiring the person to click Scan.
tags: [sfe, background-jobs, notifications, projects-ui, cors]
status: accepted
resource: app/src/lib/server/sfe-jobs.ts
timestamp: "2026-12-15T15:46:42.463Z"
---

# SFE scans run in the background; sidebar notifications + Projects SFE controls

**Decision (accepted, 2026-12-15).** SFE maps are kept fresh by a background job system instead of blocking requests or requiring the person to click Scan.

- **Runner** (`src/lib/server/sfe-jobs.ts`): queues the real CLI (`scripts/sfe.mjs`) as a child process, one at a time, deduped per project path (`enqueueSfeScan`); a 30 s timeout kills only the spawned child. Trigger points: switching the SFE tool on (all registered projects), project registration while on, completed runs (`run-done`), a periodic stale-map sweep (5 min, when the tool is on), grilling requests with a missing/stale map, and manual triggers. Stale-map assignment uses the existing snapshot immediately and queues a quiet refresh; only a project with no map at all scans synchronously (the "always assign" guarantee).
- **Notifications** (schema v13 `notifications` table, `GET /api/notifications`, `POST /api/notifications/read`): a finished job records `sfe-scan` or `sfe-scan-failed`; quiet `auto`/`stale-refresh` scans notify only when the map's node/link signature changed, so periodic refreshes don't spam. The sidebar (`SidebarNotifications.svelte`) polls every 3 s, shows a toast card next to the rail for a new notification, a bell with unread badge + tray, running-job rows, and calls `invalidateAll()` on new notifications so the current page's map counts refresh unseen.
- **Projects page**: when the SFE tool is on, each row shows **Run SFE** (queues a background scan and polls `GET /api/projects/:id/sfe` until done/failed); once `.monster/sfe.json` exists, **View document** opens `SfeMapDialog` (readable Surfaces/Core Features/Entities + evidence, links count, raw JSON disclosure). `GET /api/projects/:id/sfe` now returns `job` (current/last scan); `POST` returns 202 with the queued job instead of scanning synchronously.
- **CORS incident**: the hosted app's `/api/projects` preflight failed because the running local adapter-node server had a stale build manifest (rebuilt under the live server → lazy API chunk 500 with no CORS headers). Operational fix: clean build → stop → start; never rebuild under the running server.
