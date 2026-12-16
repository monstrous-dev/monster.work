---
type: Learning
title: "Background SFE jobs: spawn CLI per project, coalesce, notify on map change"
description: "`sfe-jobs.ts` runs `scripts/sfe.mjs <project>` via `spawn(process.execPath, [script, projectPath], { cwd: dirname(script), windowsHide: true })`; `findCliScript"
tags: [sfe, background-jobs, notifications, cors]
resource: app/src/lib/server/sfe-jobs.ts
timestamp: "2026-12-15T15:46:42.463Z"
---

# Background SFE jobs: spawn CLI per project, coalesce, notify on map change

`sfe-jobs.ts` runs `scripts/sfe.mjs <project>` via `spawn(process.execPath, [script, projectPath], { cwd: dirname(script), windowsHide: true })`; `findCliScript()` resolves `process.cwd()/scripts/sfe.mjs` or `../../../scripts/sfe.mjs` relative to `import.meta.url` (works for both `src/lib/server` and `build/server/chunks` — three levels up is `app/` in both). Jobs are keyed by normalized path (forward slashes, lowercased); a queued/running job for the same project is coalesced. Tests inject `{ database }` into `enqueueSfeScan`, which the worker carries into `notify`, so freshDb tests see their own notification rows; `waitForSfeJob` polls at 20 ms. `resetSfeJobsForTests()` clears the in-memory map/queue.

Notification policy: manual/registration/tool-enabled/run-done/grill always notify on success (and failure); `auto`/`stale-refresh` notify only if the map's SHA1 signature (nodes+links) changed — otherwise periodic 5-minute sweeps would spam the tray. `SidebarNotifications.svelte` treats the first poll as baseline (no toast for old unread items), then any higher id triggers a toast + `invalidateAll()`; opening the tray marks all read.

Gotcha (CORS): if `/api/*` preflight from the hosted SPA returns 500 without CORS headers, check the local prod log for `ERR_MODULE_NOT_FOUND build/server/chunks/_server.ts-*.js` — that's a stale manifest from building while the adapter-node server was live, not a gate/APP_ORIGIN bug. Rebuild cleanly, then stop+start the server.
