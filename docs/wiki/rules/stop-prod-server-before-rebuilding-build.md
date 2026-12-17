---
type: Rule
title: Stop prod server before rebuilding build/
description: On this project, running a build into `build/` while the local prod server is running corrupts the output — every lazy API route starts returning 500s that look
tags: [deploy, build]
timestamp: "2026-12-17T09:25:37.387Z"
---

# Stop prod server before rebuilding build/

On this project, running a build into `build/` while the local prod server is running corrupts the output — every lazy API route starts returning 500s that look like CORS failures. Evidence: build/ corruption earlier on this day while server held file locks.

Always deploy in the strict order: check live runs → stop server → fresh build → start via launcher → verify preflight (must be 204 with Access-Control-Allow-Origin). If preflight isn't 204+ACAO, rebuild before proceeding.
