---
type: Learning
title: Local app server 302-redirects to hosted UI
description: "The local app server on 47190 serves no UI; `/settings` returns a 302 to `https://app.monster.work/settings`. Pairing token lives in the browser's localStorage "
tags: [routing, pairing]
timestamp: "2026-12-08T11:30:27.799Z"
---

# Local app server 302-redirects to hosted UI

The local app server on 47190 serves no UI; `/settings` returns a 302 to `https://app.monster.work/settings`. Pairing token lives in the browser's localStorage and survives the port migration. Health check: `/healthz` returns `{status, service, schema}`.
