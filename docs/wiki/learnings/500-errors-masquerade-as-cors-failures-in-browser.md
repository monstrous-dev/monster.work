---
type: Learning
title: 500 errors masquerade as CORS failures in browser
description: When a SvelteKit server route chunk is corrupted/missing, the route returns a 500 with no CORS header. The browser then surfaces this as a generic 'Lost the loc
tags: [debugging, sveltekit, windows]
timestamp: "2026-12-17T09:29:29.015Z"
---

# 500 errors masquerade as CORS failures in browser

When a SvelteKit server route chunk is corrupted/missing, the route returns a 500 with no CORS header. The browser then surfaces this as a generic 'Lost the local server' connection error, even though `healthz` and other routes respond fine via curl.

Diagnosis shortcut: if curl preflight passes but one specific route fails in the browser, suspect a corrupted build chunk on that route, not a server or CORS problem. Check the specific API path (`/api/work-types/feature` 500'd while `/api/work-types` was 200).
