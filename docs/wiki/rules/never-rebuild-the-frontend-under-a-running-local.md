---
type: Rule
title: Never rebuild the frontend under a running local server
description: When testing against a locally running server, always order it **build → stop → start**. Rebuilding the bundle while the server process is alive leaves it servi
tags: [build, deploy, cors, local-dev]
timestamp: "2026-12-15T13:22:23.748Z"
---

# Never rebuild the frontend under a running local server

When testing against a locally running server, always order it **build → stop → start**. Rebuilding the bundle while the server process is alive leaves it serving a stale build manifest, so lazily-loaded route chunks 404/500 and the affected middlewares fall over before they can attach auth/CORS headers (symptom: an endpoint that worked earlier suddenly returns 500 with no `Access-Control-Allow-Origin`).

Evidence: `/api/settings` kept working while `/api/projects` failed preflight, because the settings route was already materialized in memory. Verify the fix with a real `OPTIONS` preflight from the app origin — expect 204 plus the CORS header — and confirm the server reports the current schema number.
