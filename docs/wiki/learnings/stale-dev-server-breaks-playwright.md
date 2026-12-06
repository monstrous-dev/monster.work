---
type: Learning
title: Stale manually-started dev server breaks Playwright and builds
description: A manually-started server on port 5290 with an in-memory manifest will serve stale routes (e.g., before `/runs` existed) and its data layer predates new migrati
tags: [testing, playwright]
timestamp: "2026-12-05T14:56:31.788Z"
---

# Stale manually-started dev server breaks Playwright and builds

A manually-started server on port 5290 with an in-memory manifest will serve stale routes (e.g., before `/runs` existed) and its data layer predates new migrations. Playwright must boot its own fresh server; kill any hand-started server before running E2E or after schema changes.
