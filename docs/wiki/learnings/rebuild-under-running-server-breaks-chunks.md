---
type: Learning
title: Rebuilding under a running adapter-node server breaks lazy chunks — 500s that look like CORS failures
description: "**Symptom (2026-12-08):** the hosted SPA at app.monster.work suddenly failed every cross-origin call with "blocked by CORS policy: No 'Access-Control-Allow-Orig"
tags: [deploy, cors, adapter-node, stale-build, debugging]
timestamp: "2026-12-08T22:21:41.840Z"
---

# Rebuilding under a running adapter-node server breaks lazy chunks — 500s that look like CORS failures

**Symptom (2026-12-08):** the hosted SPA at app.monster.work suddenly failed every cross-origin call with "blocked by CORS policy: No 'Access-Control-Allow-Origin' header" on `http://127.0.0.1:47190/api/*`. Looked like a CORS regression; it was not.

**Cause:** `npm run build` had been run while the production server was still running from `app/build/`. adapter-node lazy-loads server chunks per route; the live process kept the OLD manifest (`manifest.js-DjNqQuJn.js`) whose hashed chunk files (`_server.ts-HOHuIns2.js` etc.) were replaced by the new build. Every API request then threw `ERR_MODULE_NOT_FOUND` → SvelteKit 500 → the 500 carries no CORS headers → the browser reports it as a CORS failure. healthz kept working because its chunk was already loaded.

**Diagnosis shortcut:** `curl -i -X OPTIONS http://127.0.0.1:47190/api/<route> -H "Origin: https://app.monster.work" -H "Access-Control-Request-Method: GET"` — a healthy server answers 204 with `access-control-allow-origin`; a broken one answers 500 `{"message":"Internal Error"}`. The stack trace sits in `C:\Users\PTW\.monster.work\logs\server.err.log`.

**Fix:** kill the server by exact PID, start it again (`scripts/start.mjs`), verify the preflight. **Rule:** never `npm run build` while a server runs from `app/build/` — stop the server by PID first, rebuild, then start. This violated the standing rule and cost the session a debugging round.
