---
type: Learning
title: rawText already applies apiUrl — never pre-wrap paths
description: `rawText(apiUrl(...))` double-prefixes the origin, producing `origin + origin + /api/...` on hosted builds. This broke `readProjectDoc` preview tabs. Rule of th
tags: [api, fetch, bug]
timestamp: "2026-12-10T13:19:03.251Z"
---

# rawText already applies apiUrl — never pre-wrap paths

`rawText(apiUrl(...))` double-prefixes the origin, producing `origin + origin + /api/...` on hosted builds. This broke `readProjectDoc` preview tabs. Rule of thumb: helpers like `rawText` that call `apiUrl` internally must receive a bare path, never an `apiUrl(...)` result.
