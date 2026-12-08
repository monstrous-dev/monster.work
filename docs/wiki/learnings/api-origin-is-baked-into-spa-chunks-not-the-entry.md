---
type: Learning
title: API origin is baked into SPA chunks, not the entry
description: To verify which API base the deployed SPA uses, grep the built chunks (e.g. `nodes/0` and the api chunk), not the entry HTML. The apex site (monster.work) shows
tags: [verification, spa]
resource: app/vite.config.ts
timestamp: "2026-12-08T11:30:27.733Z"
---

# API origin is baked into SPA chunks, not the entry

To verify which API base the deployed SPA uses, grep the built chunks (e.g. `nodes/0` and the api chunk), not the entry HTML. The apex site (monster.work) shows the port as text in index.html, but app.monster.work's actual callsite lives in hashed chunks.
