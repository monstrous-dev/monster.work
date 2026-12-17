---
type: Learning
title: Safe local prod deploy order
description: Local production rebuilds must follow stop → build → launch. Deploying 0.13.0 used this order and verified healthz, preflight 204, and an authenticated board GE
tags: [deploy, release]
timestamp: "2026-12-17T10:43:10.408Z"
---

# Safe local prod deploy order

Local production rebuilds must follow stop → build → launch. Deploying 0.13.0 used this order and verified healthz, preflight 204, and an authenticated board GET 200 afterward. Presumably avoids serving a half-built bundle or port conflicts.
