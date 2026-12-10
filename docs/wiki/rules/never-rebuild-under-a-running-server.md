---
type: Rule
title: Never rebuild under a running node server — restart after the build
description: The rule
timestamp: "2026-12-10T09:45:28.421Z"
---

# Never rebuild under a running node server — restart after the build

## The rule

For monster.work's local production server (`npm run start` on port 47190), the order is always:
**build → stop the old server → start the new one.** Never `npm run build` while the server is up and then leave it running.

## Why (observed twice on 2026-12-09/10)

The built server loads `build/server/chunks/manifest.js` once at boot. Rebuilding rewrites the chunk files with new content hashes. The *running* server keeps the old manifest, so every lazily-imported route resolves a chunk file that no longer exists:

```
Error [ERR_MODULE_NOT_FOUND]: Cannot find module
  'E:\monster.work\app\build\server\chunks\_server.ts-DEmS2EpU.js'
  imported from 'E:\monster.work\app\build\server\chunks\manifest.js-Cr5G2gBp.js'
[500] OPTIONS /api/settings
```

Symptoms the user sees: pages load (they are client-side), but specific API calls return 500 — including **CORS preflights** — so the hosted SPA (`app.monster.work`) appears to "do nothing" when it calls the local server. It looks like a frontend bug and is not one.

## How to check

```bash
curl -s -o /dev/null -w "%{http_code}\n" -X OPTIONS http://127.0.0.1:47190/api/settings \
  -H "Origin: https://app.monster.work" -H "Access-Control-Request-Method: GET"
```
`204` = healthy. `500` = stale manifest → rebuild and restart.

## Corollary

A preflight failure is the first thing to test when a hosted-SPA action "silently does nothing": it never reaches the route handler, so no handler-side logging appears.
