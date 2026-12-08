---
type: Learning
title: Chrome reports a refused local-server connection as a CORS failure
description: "When the local server (127.0.0.1:5190) is down during a restart, the hosted SPA's preflight gets connection-refused, and Chrome surfaces it as 'No Access-Contro"
tags: [cors, gotcha, backend]
timestamp: "2026-12-06T11:20:18.333Z"
---

# Chrome reports a refused local-server connection as a CORS failure

When the local server (127.0.0.1:5190) is down during a restart, the hosted SPA's preflight gets connection-refused, and Chrome surfaces it as 'No Access-Control-Allow-Origin header' — a misleading signature. Check for a restart gap before chasing CORS bugs. The CORS gate itself is fine: OPTIONS returns 204 with correct headers for https://app.monster.work.
