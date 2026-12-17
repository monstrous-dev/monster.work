---
type: Rule
title: Never run npm run build while the prod server is running
description: "Applies to all agents/workers in this repo: builds into `build/` — the exact directory the prod server serves — corrupt live routes. Guarded three ways: boot-ti"
tags: [build, agents]
timestamp: "2026-12-17T13:27:56.999Z"
---

# Never run npm run build while the prod server is running

Applies to all agents/workers in this repo: builds into `build/` — the exact directory the prod server serves — corrupt live routes. Guarded three ways: boot-time chunk preload in `start.mjs` (eagerly imports every server chunk so ESM cache is immune to disk rewrites), an AGENTS.md build guard in `app/`, and never-build-while-running deploy order.
