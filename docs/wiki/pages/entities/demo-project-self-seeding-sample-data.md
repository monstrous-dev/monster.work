---
type: Entity
title: Demo project (self-seeding sample data)
description: A built-in **Demo** project ships with the app and is auto-seeded on first boot (schema v9) by the demo seed module. It creates a real git-inited folder under t
tags: [demo, seed, schema-v9]
timestamp: "2026-12-08T15:24:27.425Z"
---

# Demo project (self-seeding sample data)

A built-in **Demo** project ships with the app and is auto-seeded on first boot (schema v9) by the demo seed module. It creates a real git-inited folder under the app home (`~/.monster.work/demo` — README, `counter.js` with a deliberate bug, `test.js`, runnable `package.json`), registers the project, files three structured backlog items, and creates two named direct sessions with recorded turns.

Seeding is idempotent (a `demo_seeded` ledger key prevents re-seeding). Tests/e2e skip it via `MONSTER_NO_DEMO`. Toggling it off in Settings → Demo hides it from every surface (board, backlog, registry, picker, workbench, filing) without touching the folder on disk.
