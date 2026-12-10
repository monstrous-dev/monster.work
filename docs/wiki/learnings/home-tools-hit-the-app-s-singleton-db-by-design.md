---
type: Learning
title: home-tools hit the app's singleton DB by design
description: Tests for pi tools (`home-tools.ts`) can't use `freshDb()` — the tools operate on the real app's singleton DB, so test them against the real temp home, not an i
tags: [testing, architecture]
resource: app/src/lib/server/home-tools.ts
timestamp: "2026-12-10T11:12:41.705Z"
---

# home-tools hit the app's singleton DB by design

Tests for pi tools (`home-tools.ts`) can't use `freshDb()` — the tools operate on the real app's singleton DB, so test them against the real temp home, not an in-memory instance. Also, spying on a module's export doesn't intercept internal calls; use `vi.mock` instead.
