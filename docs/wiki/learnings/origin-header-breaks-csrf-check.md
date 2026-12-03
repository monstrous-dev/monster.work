---
type: Learning
title: Origin header breaks CSRF check on same-origin POSTs
description: Browsers send an `Origin` header even on same-origin POSTs, so the app's CSRF/origin check was rejecting every local form submit with 403. The check must allow 
tags: [security, sveltekit]
resource: app/src/hooks.server.ts
timestamp: "2026-12-03T15:05:32.942Z"
---

# Origin header breaks CSRF check on same-origin POSTs

Browsers send an `Origin` header even on same-origin POSTs, so the app's CSRF/origin check was rejecting every local form submit with 403. The check must allow same-origin requests explicitly.
