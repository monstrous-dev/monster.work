---
type: Learning
title: "Railway rootDirectory precedence: ServiceInstance overrides trigger"
description: When Railway GitHub triggers failed to build a monorepo, the `rootDirectory` set on the trigger didn't take effect because the **ServiceInstance-level** `rootDi
tags: [railway, deploy, monorepo]
timestamp: "2026-12-05T11:39:12.771Z"
---

# Railway rootDirectory precedence: ServiceInstance overrides trigger

When Railway GitHub triggers failed to build a monorepo, the `rootDirectory` set on the trigger didn't take effect because the **ServiceInstance-level** `rootDirectory` (the dashboard's Root Directory setting) wins. Both instances had `rootDirectory: null`, causing Railpack to analyze the repo root instead of `site/` and `app/`.
