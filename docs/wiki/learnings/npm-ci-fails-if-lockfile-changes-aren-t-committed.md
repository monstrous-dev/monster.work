---
type: Learning
title: npm ci fails if lockfile changes aren't committed
description: Adding a dependency (e.g. `@playwright/test`) with npm locally updates `package-lock.json`; if that lockfile change isn't committed, Docker's `npm ci` step fail
tags: [docker, npm, ci]
timestamp: "2026-12-05T11:42:17.269Z"
---

# npm ci fails if lockfile changes aren't committed

Adding a dependency (e.g. `@playwright/test`) with npm locally updates `package-lock.json`; if that lockfile change isn't committed, Docker's `npm ci` step fails the build. Always ship `package-lock.json` alongside dependency changes.
