---
type: Learning
title: Loopback requests without Origin bypass the API gate
description: Requests from loopback with no `Origin` header pass the auth gate (that's how `curl` reads `/api/settings`). The launcher exploits this by fetching the token it
timestamp: "2026-12-04T15:09:46.843Z"
---

# Loopback requests without Origin bypass the API gate

Requests from loopback with no `Origin` header pass the auth gate (that's how `curl` reads `/api/settings`). The launcher exploits this by fetching the token itself and handing it to the browser via the URL fragment, consumed by `tokenFromHash()` on the hosted app.

Keep this in mind when tightening CORS/gate logic — removing the no-Origin allowance would break both `curl` workflows and the pairing handoff.
