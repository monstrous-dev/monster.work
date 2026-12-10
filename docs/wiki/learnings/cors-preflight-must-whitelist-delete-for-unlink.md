---
type: Learning
title: CORS preflight must whitelist DELETE for unlink
description: The hosted SPA calls the local API cross-origin, so non-simple methods (DELETE) trigger a preflight. The CORS layer only allowed GET/POST/PUT, so `DELETE /api/p
tags: [api, cors]
timestamp: "2026-12-10T11:17:14.517Z"
---

# CORS preflight must whitelist DELETE for unlink

The hosted SPA calls the local API cross-origin, so non-simple methods (DELETE) trigger a preflight. The CORS layer only allowed GET/POST/PUT, so `DELETE /api/projects/:id` failed silently from the browser even though the route existed. Preflight now returns 204 with DELETE in `Access-Control-Allow-Methods`.
