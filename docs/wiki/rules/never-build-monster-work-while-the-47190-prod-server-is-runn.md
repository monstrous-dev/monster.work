---
type: Rule
title: Never build monster.work while the 47190 prod server is running
description: "**Guideline:** On this Windows machine, never run `npm run build` in `app/` while the production server (port 47190) is running — not even for a gate/verificati"
tags: [build, deploy, windows, monster-work, corruption]
timestamp: "2026-12-17T09:29:17.360Z"
---

# Never build monster.work while the 47190 prod server is running

**Guideline:** On this Windows machine, never run `npm run build` in `app/` while the production server (port 47190) is running — not even for a gate/verification build. The safe order is always: **stop the server → build → start** (`node scripts/launch.mjs`).

**When it applies:** any build of the monster.work app on PTW's machine while prod is up — including CI-style gate runs delegated to workers.

**Rationale (evidence, 2026-12-17, twice in one day):** the running server lazily imports route chunks from `build/server/chunks/` at request time. A build executed while the server holds the directory raced Windows file locks and produced a `build/` where the manifest referenced chunk files that were never written (or were deleted mid-read). The still-running server then 500'd on lazily-loaded routes (`/api/work-types/feature`, earlier `/api/*` broadly). A 500 response carries no `Access-Control-Allow-Origin` header, so the hosted SPA reports it as a CORS failure / "Lost the local server" — masking the real cause. Symptoms: healthz + already-loaded routes answer fine, other routes 500; browser shows CORS/"Failed to fetch".

**Repair recipe (verified working both times):** verify no live runs (node:sqlite readOnly on `~/.monster.work/monster.db`, `select id from runs where status in ('running','queued')`) → `netstat -ano | grep :47190` for the PID → confirm via `Get-CimInstance Win32_Process` that CommandLine is `node scripts/start.mjs` → `taskkill //PID <pid> //T //F` → `rm -rf build .svelte-kit` → `npm run build` → `node scripts/launch.mjs` (detached starter; never `nohup npm run start`, it dies with the parent shell) → verify `healthz` AND an authenticated GET against the specific route that failed, not just healthz.
