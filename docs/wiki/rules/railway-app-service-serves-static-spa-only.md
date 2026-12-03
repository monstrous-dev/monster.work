---
type: Rule
title: Railway app service serves static SPA only, never the API
description: The Host-header gate in the API server intentionally 421s any non-loopback Host (fail-closed local server). Therefore any public deploy (e.g. Railway `app` serv
tags: [architecture, security]
timestamp: "2026-12-03T15:19:30.329Z"
---

# Railway app service serves static SPA only, never the API

The Host-header gate in the API server intentionally 421s any non-loopback Host (fail-closed local server). Therefore any public deploy (e.g. Railway `app` service) must serve only the static SPA (nginx on port 80); the SPA calls `http://127.0.0.1:5190` cross-origin with a pairing token. Never expose the API server on a public domain.
